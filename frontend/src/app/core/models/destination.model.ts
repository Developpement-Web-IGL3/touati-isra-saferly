// Interfaces et modèles de données de Saferly

export type Statut = 'reve' | 'planifie' | 'visite';

export type Continent = 'Europe' | 'Asie' | 'Afrique' | 'Amérique' | 'Océanie';

/** Destination telle qu'on la manipule dans l'application (noms en français). */
export interface Destination {
  id: number;
  ville: string;
  pays: string;
  continent: Continent;
  emoji: string;
  description: string;
  budget: number; // en euros
  dureeJours: number;
  statut: Statut;
  note: number; // de 0 à 5 (ma note personnelle)
  favori: boolean;
  securite: number; // indice de sécurité de 1 (déconseillée) à 5 (très sûre)
  dateDepart?: string; // format ISO : 2027-04-10
  image?: string; // URL optionnelle
}

// Une destination qui n'a pas encore d'identifiant (avant l'ajout)
export type NouvelleDestination = Omit<Destination, 'id'>;

/** Destination telle que l'API la renvoie (noms en anglais, comme les colonnes SQL). */
export interface DestinationApi {
  id: number;
  city: string;
  country: string;
  continent: Continent;
  description: string;
  budget: number;
  duration: number;
  status: 'dream' | 'planned' | 'visited';
  rating: number | null;
  is_favorite: boolean;
  emoji: string;
  departure_date: string | null;
  image_url: string | null;
  safety_score: number;
}

export type DestinationApiInput = Omit<DestinationApi, 'id'>;

const STATUT_VERS_API = { reve: 'dream', planifie: 'planned', visite: 'visited' } as const;
const STATUT_DEPUIS_API = { dream: 'reve', planned: 'planifie', visited: 'visite' } as const;

/** Convertit une destination de l'API vers le modèle de l'application. */
export function depuisApi(api: DestinationApi): Destination {
  return {
    id: api.id,
    ville: api.city,
    pays: api.country,
    continent: api.continent,
    emoji: api.emoji,
    description: api.description,
    budget: api.budget,
    dureeJours: api.duration,
    statut: STATUT_DEPUIS_API[api.status],
    note: api.rating ?? 0,
    favori: api.is_favorite,
    securite: api.safety_score,
    dateDepart: api.departure_date ?? undefined,
    image: api.image_url ?? undefined,
  };
}

/** Convertit le modèle de l'application vers le corps attendu par l'API. */
export function versApi(d: NouvelleDestination): DestinationApiInput {
  return {
    city: d.ville,
    country: d.pays,
    continent: d.continent,
    description: d.description,
    budget: d.budget,
    duration: d.dureeJours,
    status: STATUT_VERS_API[d.statut],
    rating: d.note,
    is_favorite: d.favori,
    emoji: d.emoji,
    departure_date: d.statut === 'planifie' ? (d.dateDepart ?? null) : null,
    image_url: d.image ?? null,
    safety_score: d.securite,
  };
}

export const CONTINENTS: Continent[] = ['Europe', 'Asie', 'Afrique', 'Amérique', 'Océanie'];

export const STATUTS: { valeur: Statut; libelle: string; icone: string }[] = [
  { valeur: 'reve', libelle: "Je rêve d'y aller", icone: '💭' },
  { valeur: 'planifie', libelle: 'Voyage planifié', icone: '🗓️' },
  { valeur: 'visite', libelle: 'Déjà visité', icone: '✅' },
];

// Couleurs du dégradé de chaque carte selon le continent
export const COULEURS_CONTINENT: Record<Continent, [string, string]> = {
  Europe: ['#5b86e5', '#36d1dc'],
  Asie: ['#ff758c', '#ff9a8b'],
  Afrique: ['#f7971e', '#ffd200'],
  Amérique: ['#11998e', '#38ef7d'],
  Océanie: ['#7f5af0', '#2cb67d'],
};

export function libelleStatut(statut: Statut): string {
  return STATUTS.find((s) => s.valeur === statut)?.libelle ?? statut;
}

/** Niveau de sécurité affiché pour un indice de 1 à 5. */
export function niveauSecurite(score: number): { libelle: string; classe: string } {
  switch (Math.round(score)) {
    case 5:
      return { libelle: 'Très sûre', classe: 'tres-sure' };
    case 4:
      return { libelle: 'Sûre', classe: 'sure' };
    case 3:
      return { libelle: 'Vigilance', classe: 'vigilance' };
    case 2:
      return { libelle: 'Prudence', classe: 'prudence' };
    default:
      return { libelle: 'Déconseillée', classe: 'deconseillee' };
  }
}
