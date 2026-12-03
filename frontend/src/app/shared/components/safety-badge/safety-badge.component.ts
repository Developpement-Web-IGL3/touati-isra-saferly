import { Component, computed, input } from '@angular/core';
import { niveauSecurite } from '../../../core/models/destination.model';

/** Badge d'indice de sécurité (1 à 5) : la couleur et le texte changent selon le niveau. */
@Component({
  selector: 'app-safety-badge',
  template: `
    <span
      class="securite"
      [class]="'securite securite-' + niveau().classe"
      [class.securite-compact]="compact()"
      [attr.title]="'Indice de sécurité : ' + score() + ' sur 5'"
    >
      🛡️ {{ score() }}/5 @if (!compact()) { · {{ niveau().libelle }} }
    </span>
  `,
})
export class SafetyBadgeComponent {
  readonly score = input.required<number>();
  readonly compact = input(false);

  protected readonly niveau = computed(() => niveauSecurite(this.score()));
}
