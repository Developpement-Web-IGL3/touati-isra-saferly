import { Pipe, PipeTransform } from '@angular/core';

/** Pipe personnalisé : 1500 → « 1 500 € » */
@Pipe({ name: 'budget' })
export class BudgetPipe implements PipeTransform {
  transform(valeur: number | null | undefined, symbole = '€'): string {
    if (valeur === null || valeur === undefined || isNaN(valeur)) {
      return '';
    }
    const avecEspaces = Math.round(valeur)
      .toString()
      .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return `${avecEspaces} ${symbole}`;
  }
}
