import { Pipe, PipeTransform } from '@angular/core';

/** Pipe personnalisé : 3 → « 3 jours », 7 → « 1 semaine », 10 → « 1 sem. 3 j » */
@Pipe({ name: 'duree' })
export class DureePipe implements PipeTransform {
  transform(jours: number | null | undefined): string {
    if (!jours || jours < 1) {
      return '';
    }
    if (jours === 1) {
      return '1 jour';
    }
    if (jours < 7) {
      return `${jours} jours`;
    }
    const semaines = Math.floor(jours / 7);
    const reste = jours % 7;
    if (reste === 0) {
      return `${semaines} semaine${semaines > 1 ? 's' : ''}`;
    }
    return `${semaines} sem. ${reste} j`;
  }
}
