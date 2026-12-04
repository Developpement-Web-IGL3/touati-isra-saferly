import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Avis } from '../../../core/models/avis.model';
import { AuthService } from '../../../core/services/auth.service';
import { AvisService } from '../../../core/services/avis.service';
import { ToastService } from '../../../core/services/toast.service';
import { StarRatingComponent } from '../../../shared/components/star-rating/star-rating.component';

/** Avis des voyageurs sur une destination : liste, publication et suppression. */
@Component({
  selector: 'app-avis-section',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, StarRatingComponent],
  templateUrl: './avis-section.component.html',
})
export class AvisSectionComponent {
  readonly destinationId = input.required<number>();

  private readonly service = inject(AvisService);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);

  protected readonly avis = signal<Avis[]>([]);
  protected readonly note = signal(0);
  protected readonly envoiEnCours = signal(false);

  protected readonly noteMoyenne = computed(() => {
    const liste = this.avis();
    if (liste.length === 0) {
      return 0;
    }
    return Math.round((liste.reduce((somme, a) => somme + a.note, 0) / liste.length) * 10) / 10;
  });

  protected readonly form = inject(NonNullableFormBuilder).group({
    contenu: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(1000)]],
  });

  constructor() {
    // Recharge les avis chaque fois que la destination affichée change
    effect(() => {
      this.service.lister(this.destinationId()).subscribe({
        next: (liste) => this.avis.set(liste),
        error: () => this.avis.set([]),
      });
    });
  }

  protected peutSupprimer(avis: Avis): boolean {
    const utilisateur = this.auth.utilisateur();
    return !!utilisateur && (utilisateur.role === 'admin' || utilisateur.id === avis.userId);
  }

  protected publier(): void {
    if (this.form.invalid || this.note() === 0) {
      this.form.markAllAsTouched();
      return;
    }

    this.envoiEnCours.set(true);
    this.service
      .ajouter(this.destinationId(), this.form.controls.contenu.value.trim(), this.note())
      .subscribe({
        next: (nouvel) => {
          this.avis.update((liste) => [nouvel, ...liste]);
          this.form.reset();
          this.note.set(0);
          this.envoiEnCours.set(false);
          this.toast.succes('Merci, ton avis est publié !');
        },
        error: () => this.envoiEnCours.set(false),
      });
  }

  protected supprimer(id: number): void {
    this.service.supprimer(id).subscribe({
      next: () => {
        this.avis.update((liste) => liste.filter((a) => a.id !== id));
        this.toast.succes('Avis supprimé.');
      },
      error: () => undefined,
    });
  }
}
