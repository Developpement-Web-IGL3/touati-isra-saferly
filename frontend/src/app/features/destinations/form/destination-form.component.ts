import { Component, effect, inject, signal, untracked } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AvecModifications } from '../../../core/guards/guards';
import { CONTINENTS, Continent, STATUTS, Statut } from '../../../core/models/destination.model';
import { DestinationService } from '../../../core/services/destination.service';
import { ToastService } from '../../../core/services/toast.service';
import { dateDepartCoherente, sansChiffres } from '../../../core/validators/custom-validators';
import { SharedModule } from '../../../shared/shared.module';

@Component({
  selector: 'app-destination-form',
  imports: [ReactiveFormsModule, RouterLink, SharedModule],
  templateUrl: './destination-form.component.html',
})
export class DestinationFormComponent implements AvecModifications {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly service = inject(DestinationService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly continents = CONTINENTS;
  protected readonly statuts = STATUTS;
  protected readonly emojis = ['🗼', '🏯', '🕌', '🏛️', '🌅', '🐪', '🗽', '🌴', '🌌', '🏔️', '🏖️', '🎡', '🌍'];

  // Si l'URL contient un :id, on est en mode « modification »
  protected readonly idEdition: number | null = Number(this.route.snapshot.paramMap.get('id')) || null;

  // Formulaire réactif (typé) avec validateurs prédéfinis et personnalisés
  protected readonly form = this.fb.group(
    {
      ville: ['', [Validators.required, Validators.minLength(2), sansChiffres]],
      pays: ['', [Validators.required, Validators.minLength(2), sansChiffres]],
      continent: ['Europe' as Continent, Validators.required],
      emoji: ['🌍'],
      description: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(200)]],
      budget: [1000, [Validators.required, Validators.min(0), Validators.max(100000)]],
      dureeJours: [7, [Validators.required, Validators.min(1), Validators.max(90)]],
      statut: ['reve' as Statut, Validators.required],
      dateDepart: [''],
      securite: [3, [Validators.required, Validators.min(1), Validators.max(5)]],
      note: [0],
      image: ['', Validators.pattern(/^(https?:\/\/\S+)?$/)],
    },
    { validators: dateDepartCoherente },
  );

  // Les valeurs du formulaire exposées en signaux (aperçu en direct + champ date conditionnel)
  protected readonly statutActuel = toSignal(this.form.controls.statut.valueChanges, {
    initialValue: this.form.controls.statut.value,
  });
  protected readonly apercu = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  protected readonly soumis = signal(false);
  protected readonly enCours = signal(false);

  private dejaCharge = false;

  constructor() {
    if (this.idEdition) {
      // Les destinations arrivent de l'API : on remplit le formulaire dès qu'elles sont chargées
      effect(() => {
        if (this.service.chargement() || this.dejaCharge) {
          return;
        }
        const existante = this.service.getById(this.idEdition as number);

        untracked(() => {
          this.dejaCharge = true;
          if (!existante) {
            this.toast.erreur("Cette destination n'existe pas.");
            this.router.navigate(['/destinations']);
            return;
          }
          this.form.patchValue({
            ville: existante.ville,
            pays: existante.pays,
            continent: existante.continent,
            emoji: existante.emoji,
            description: existante.description,
            budget: existante.budget,
            dureeJours: existante.dureeJours,
            statut: existante.statut,
            dateDepart: existante.dateDepart ?? '',
            securite: existante.securite,
            note: existante.note,
            image: existante.image ?? '',
          });
          this.form.markAsPristine();
        });
      });
    }
  }

  /** Utilisé par le guard pour savoir s'il faut demander confirmation avant de quitter */
  aDesModifications(): boolean {
    return this.form.dirty;
  }

  protected champInvalide(nom: string): boolean {
    const champ = this.form.get(nom);
    return !!champ && champ.invalid && (champ.touched || champ.dirty || this.soumis());
  }

  protected choisirEmoji(emoji: string): void {
    this.form.controls.emoji.setValue(emoji);
    this.form.markAsDirty();
  }

  protected changerNote(note: number): void {
    this.form.controls.note.setValue(note);
    this.form.markAsDirty();
  }

  protected envoyer(): void {
    this.soumis.set(true);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const valeurs = this.form.getRawValue();
    const donnees = {
      ...valeurs,
      // Si le voyage n'est pas planifié, on ne garde pas de date
      dateDepart: valeurs.statut === 'planifie' && valeurs.dateDepart ? valeurs.dateDepart : undefined,
      image: valeurs.image.trim() || undefined,
    };

    this.enCours.set(true);

    if (this.idEdition) {
      this.service.update(this.idEdition, donnees).subscribe({
        next: () => this.terminer(this.idEdition as number, 'Destination modifiée.'),
        error: () => this.enCours.set(false),
      });
    } else {
      this.service.add({ ...donnees, favori: false }).subscribe({
        next: (creee) => this.terminer(creee.id, 'Destination ajoutée à ton carnet !'),
        error: () => this.enCours.set(false),
      });
    }
  }

  private terminer(id: number, message: string): void {
    // Formulaire « propre » : le guard ne demandera pas de confirmation en quittant la page
    this.form.markAsPristine();
    this.enCours.set(false);
    this.toast.succes(message);
    this.router.navigate(['/destinations', id]);
  }
}
