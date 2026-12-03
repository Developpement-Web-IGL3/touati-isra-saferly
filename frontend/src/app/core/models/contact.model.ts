export type CategorieContact = 'police' | 'ambulance' | 'pompiers' | 'ambassade' | 'autre';

export interface Contact {
  id: number;
  destinationId: number;
  libelle: string;
  telephone: string;
  categorie: CategorieContact;
}

export interface ContactApi {
  id: number;
  destination_id: number;
  label: string;
  phone: string;
  category: CategorieContact;
}

export const CATEGORIES_CONTACT: { valeur: CategorieContact; libelle: string; icone: string }[] = [
  { valeur: 'police', libelle: 'Police', icone: '🚓' },
  { valeur: 'ambulance', libelle: 'Ambulance', icone: '🚑' },
  { valeur: 'pompiers', libelle: 'Pompiers', icone: '🚒' },
  { valeur: 'ambassade', libelle: 'Ambassade', icone: '🏛️' },
  { valeur: 'autre', libelle: 'Autre', icone: '☎️' },
];

export function icone(categorie: CategorieContact): string {
  return CATEGORIES_CONTACT.find((c) => c.valeur === categorie)?.icone ?? '☎️';
}

export function contactDepuisApi(api: ContactApi): Contact {
  return {
    id: api.id,
    destinationId: api.destination_id,
    libelle: api.label,
    telephone: api.phone,
    categorie: api.category,
  };
}
