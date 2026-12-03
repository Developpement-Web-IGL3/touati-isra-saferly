import { Component, input } from '@angular/core';

/** Petite carte de statistique (icône + valeur + libellé). Utilise les entrées par signaux : input(). */
@Component({
  selector: 'app-stat-card',
  template: `
    <div class="stat">
      <span class="stat-icone" aria-hidden="true">{{ icone() }}</span>
      <strong class="stat-valeur">{{ valeur() }}</strong>
      <span class="stat-libelle">{{ libelle() }}</span>
    </div>
  `,
})
export class StatCardComponent {
  readonly icone = input('');
  readonly valeur = input<string | number>(0);
  readonly libelle = input('');
}
