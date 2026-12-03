export interface Avis {
  id: number;
  destinationId: number;
  userId: number | null;
  auteur: string;
  contenu: string;
  note: number; // 1 à 5
  date: string; // date ISO
}

export interface AvisApi {
  id: number;
  destination_id: number;
  user_id: number | null;
  author: string;
  content: string;
  rating: number;
  created_at: string;
}

export function avisDepuisApi(api: AvisApi): Avis {
  return {
    id: api.id,
    destinationId: api.destination_id,
    userId: api.user_id,
    auteur: api.author,
    contenu: api.content,
    note: api.rating,
    date: api.created_at,
  };
}
