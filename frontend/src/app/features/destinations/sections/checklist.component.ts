import { Component, computed, inject, input, linkedSignal } from '@angular/core';
import { ChecklistService, ELEMENTS_CHECKLIST } from '../../../core/services/checklist.service';

/** Checklist de départ : chaque case cochée est mémorisée dans le navigateur, par destination. */
@Component({
  selector: 'app-checklist',
  template: `
    <section class="bloc" aria-labelledby="titre-checklist">
      <div class="bloc-entete">
        <h2 id="titre-checklist">✅ Checklist avant le départ</h2>
        <span class="bloc-resume">{{ coches().length }}/{{ elements.length }}</span>
      </div>

      <div
        class="progression"
        role="progressbar"
        aria-label="Avancement de la préparation"
        [attr.aria-valuenow]="pourcentage()"
        aria-valuemin="0"
        aria-valuemax="100"
      >
        <div class="progression-barre" [style.width.%]="pourcentage()"></div>
      </div>

      @if (prete()) {
        <p class="encart-succes">🎉 Tout est prêt, bon voyage !</p>
      }

      <ul class="checklist">
        @for (e of elements; track e.id) {
          <li>
            <label>
              <input type="checkbox" [checked]="coches().includes(e.id)" (change)="basculer(e.id)" />
              <span>{{ e.libelle }}</span>
            </label>
          </li>
        }
      </ul>
    </section>
  `,
})
export class ChecklistComponent {
  readonly destinationId = input.required<number>();

  private readonly service = inject(ChecklistService);
  protected readonly elements = ELEMENTS_CHECKLIST;

  // linkedSignal : se réinitialise tout seul quand la destination change, mais reste modifiable
  protected readonly coches = linkedSignal<string[]>(() => this.service.lire(this.destinationId()));

  protected readonly pourcentage = computed(() =>
    Math.round((this.coches().length / this.elements.length) * 100),
  );

  protected readonly prete = computed(() => this.coches().length === this.elements.length);

  protected basculer(id: string): void {
    this.coches.update((liste) => (liste.includes(id) ? liste.filter((x) => x !== id) : [...liste, id]));
    this.service.ecrire(this.destinationId(), this.coches());
  }
}
