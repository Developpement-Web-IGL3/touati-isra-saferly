import { Injectable } from '@angular/core';

export interface ElementChecklist {
  id: string;
  libelle: string;
}

/** Les vérifications à faire avant un départ en toute sécurité. */
export const ELEMENTS_CHECKLIST: ElementChecklist[] = [
  { id: 'passeport', libelle: 'Passeport valide (au moins 6 mois après le retour)' },
  { id: 'visa', libelle: "Visa ou autorisation d'entrée vérifiés" },
  { id: 'assurance', libelle: 'Assurance voyage et rapatriement souscrite' },
  { id: 'sante', libelle: 'Vaccins et traitements à jour' },
  { id: 'copies', libelle: 'Copies numériques des documents importants' },
  { id: 'urgences', libelle: "Numéros d'urgence enregistrés dans le téléphone" },
  { id: 'proche', libelle: "Itinéraire et hébergement partagés avec un proche" },
  { id: 'banque', libelle: 'Banque prévenue et moyen de paiement de secours' },
];

/** Mémorise, pour chaque destination, les éléments déjà cochés (dans le navigateur). */
@Injectable({ providedIn: 'root' })
export class ChecklistService {
  lire(destinationId: number): string[] {
    try {
      const brut = localStorage.getItem(this.cle(destinationId));
      const donnees: unknown = brut ? JSON.parse(brut) : [];
      return Array.isArray(donnees) ? donnees.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  }

  ecrire(destinationId: number, coches: string[]): void {
    try {
      localStorage.setItem(this.cle(destinationId), JSON.stringify(coches));
    } catch {
      // stockage indisponible : on ignore
    }
  }

  private cle(destinationId: number): string {
    return `saferly.checklist.${destinationId}`;
  }
}
