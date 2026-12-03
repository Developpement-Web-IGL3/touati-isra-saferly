import { Directive, computed, input, signal } from '@angular/core';

/**
 * Directive d'attribut personnalisée : soulève l'élément quand la souris passe dessus.
 * Utilisation : <article appHoverLift> ou <article [appHoverLift]="10">
 * Les liaisons avec l'élément hôte sont déclarées dans l'objet « host ».
 */
@Directive({
  selector: '[appHoverLift]',
  host: {
    '[style.transform]': 'transform()',
    '[style.box-shadow]': 'ombre()',
    '[style.transition]': '"transform 0.2s ease, box-shadow 0.2s ease"',
    '(mouseenter)': 'actif.set(true)',
    '(mouseleave)': 'actif.set(false)',
    '(focusin)': 'actif.set(true)',
    '(focusout)': 'actif.set(false)',
  },
})
export class HoverLiftDirective {
  /** Hauteur du soulèvement en pixels (6 par défaut) */
  readonly appHoverLift = input<number | string>(6);

  readonly actif = signal(false);

  readonly transform = computed(() => {
    const hauteur = Number(this.appHoverLift()) || 6;
    return this.actif() ? `translateY(-${hauteur}px)` : '';
  });

  readonly ombre = computed(() =>
    this.actif() ? '0 16px 32px rgba(27, 35, 64, 0.18)' : '',
  );
}
