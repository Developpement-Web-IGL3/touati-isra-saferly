import { Component, effect, inject, input, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import {
  CATEGORIES_CONTACT,
  CategorieContact,
  Contact,
  icone,
} from '../../../core/models/contact.model';
import { AuthService } from '../../../core/services/auth.service';
import { ContactService } from '../../../core/services/contact.service';
import { ToastService } from '../../../core/services/toast.service';
import { telephoneValide } from '../../../core/validators/custom-validators';

/** Contacts d'urgence d'une destination : liste, ajout et suppression. */
@Component({
  selector: 'app-contacts-section',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './contacts-section.component.html',
})
export class ContactsSectionComponent {
  readonly destinationId = input.required<number>();

  private readonly service = inject(ContactService);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);

  protected readonly contacts = signal<Contact[]>([]);
  protected readonly categories = CATEGORIES_CONTACT;
  protected readonly icone = icone;
  protected readonly formulaireOuvert = signal(false);

  protected readonly form = inject(NonNullableFormBuilder).group({
    libelle: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(80)]],
    telephone: ['', [Validators.required, telephoneValide]],
    categorie: ['police' as CategorieContact],
  });

  constructor() {
    effect(() => {
      this.service.lister(this.destinationId()).subscribe({
        next: (liste) => this.contacts.set(liste),
        error: () => this.contacts.set([]),
      });
    });
  }

  protected ajouter(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const { libelle, telephone, categorie } = this.form.getRawValue();
    this.service.ajouter(this.destinationId(), libelle.trim(), telephone.trim(), categorie).subscribe({
      next: (nouveau) => {
        this.contacts.update((liste) => [...liste, nouveau]);
        this.form.reset({ libelle: '', telephone: '', categorie: 'police' });
        this.formulaireOuvert.set(false);
        this.toast.succes("Contact d'urgence ajouté.");
      },
      error: () => undefined,
    });
  }

  protected supprimer(id: number): void {
    this.service.supprimer(id).subscribe({
      next: () => {
        this.contacts.update((liste) => liste.filter((c) => c.id !== id));
        this.toast.succes('Contact supprimé.');
      },
      error: () => undefined,
    });
  }
}
