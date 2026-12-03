import { Component, EventEmitter, Input, Output } from '@angular/core';

/**
 * Composant réutilisable : affiche une note sur 5 en étoiles.
 * - @Input  : la note et le mode éditable (le parent envoie des données)
 * - @Output : noteChange (le composant prévient le parent)
 * Comme l'Output s'appelle « noteChange », on peut écrire [(note)]="maNote" (two-way binding).
 */
@Component({
  selector: 'app-star-rating',
  template: `
    <span class="etoiles" [class.editable]="editable" role="group" aria-label="Note sur 5">
      @for (etoile of etoiles; track etoile) {
        <button
          type="button"
          class="etoile"
          [class.allumee]="etoile <= note"
          [disabled]="!editable"
          [attr.aria-label]="etoile + ' sur 5'"
          [attr.aria-pressed]="etoile <= note"
          (click)="choisir(etoile)"
        >
          ★
        </button>
      }
    </span>
  `,
})
export class StarRatingComponent {
  @Input() note = 0;
  @Input() editable = false;
  @Output() noteChange = new EventEmitter<number>();

  readonly etoiles = [1, 2, 3, 4, 5];

  choisir(valeur: number): void {
    if (!this.editable) {
      return;
    }
    // Un deuxième clic sur la même étoile remet la note à 0
    this.noteChange.emit(valeur === this.note ? 0 : valeur);
  }
}
