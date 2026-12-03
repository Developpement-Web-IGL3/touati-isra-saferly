import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Observable, map, tap, throwError } from 'rxjs';
import { API_URL } from '../config/api.config';
import {
  Destination,
  DestinationApi,
  NouvelleDestination,
  depuisApi,
  versApi,
} from '../models/destination.model';

/**
 * Service central des destinations.
 * - Il parle à l'API REST avec HttpClient (CRUD complet).
 * - Il garde l'état en mémoire avec des Signals : les composants se mettent à jour tout seuls.
 */
@Injectable({ providedIn: 'root' })
export class DestinationService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/destinations`;

  private readonly _destinations = signal<Destination[]>([]);

  /** Liste en lecture seule pour les composants */
  readonly destinations = this._destinations.asReadonly();

  readonly chargement = signal(true);
  readonly erreur = signal<string | null>(null);

  // ----- Valeurs calculées (computed) -----
  readonly total = computed(() => this._destinations().length);

  readonly visitees = computed(() => this._destinations().filter((d) => d.statut === 'visite'));

  readonly favoris = computed(() => this._destinations().filter((d) => d.favori));

  readonly nbPaysVisites = computed(() => new Set(this.visitees().map((d) => d.pays)).size);

  readonly budgetPlanifie = computed(() => this.sommeBudget('planifie'));

  readonly budgetReve = computed(() => this.sommeBudget('reve'));

  /** Indice de sécurité moyen de toutes les destinations (arrondi à 0,1) */
  readonly securiteMoyenne = computed(() => {
    const liste = this._destinations();
    if (liste.length === 0) {
      return 0;
    }
    const somme = liste.reduce((total, d) => total + d.securite, 0);
    return Math.round((somme / liste.length) * 10) / 10;
  });

  /** Voyages planifiés dont l'indice de sécurité est faible : à surveiller avant de partir */
  readonly aSurveiller = computed(() =>
    this._destinations().filter((d) => d.statut === 'planifie' && d.securite <= 2),
  );

  readonly meilleuresNotes = computed(() =>
    [...this._destinations()]
      .filter((d) => d.note > 0)
      .sort((a, b) => b.note - a.note)
      .slice(0, 3),
  );

  readonly prochaineDestination = computed(() => {
    const aujourdhui = new Date().toISOString().slice(0, 10);
    return this._destinations()
      .filter((d) => d.statut === 'planifie' && !!d.dateDepart && d.dateDepart >= aujourdhui)
      .sort((a, b) => (a.dateDepart as string).localeCompare(b.dateDepart as string))[0];
  });

  constructor() {
    this.charger();
  }

  // ---------- Lecture ----------

  /** (Re)charge la liste depuis l'API */
  charger(): void {
    this.chargement.set(true);
    this.erreur.set(null);

    this.http.get<DestinationApi[]>(this.url).subscribe({
      next: (lignes) => {
        this._destinations.set(lignes.map(depuisApi));
        this.chargement.set(false);
      },
      error: () => {
        this.erreur.set("Impossible de charger les destinations. L'API est-elle démarrée ?");
        this.chargement.set(false);
      },
    });
  }

  getById(id: number): Destination | undefined {
    return this._destinations().find((d) => d.id === id);
  }

  // ---------- CRUD ----------

  add(data: NouvelleDestination): Observable<Destination> {
    return this.http.post<DestinationApi>(this.url, versApi(data)).pipe(
      map(depuisApi),
      tap((creee) => this._destinations.update((liste) => [...liste, creee])),
    );
  }

  /** L'API remplace tout l'enregistrement : on fusionne donc les changements avec l'existant. */
  update(id: number, changements: Partial<NouvelleDestination>): Observable<Destination> {
    const actuelle = this.getById(id);
    if (!actuelle) {
      return throwError(() => new Error('Destination introuvable'));
    }
    const { id: _id, ...sansId } = actuelle;
    const fusion: NouvelleDestination = { ...sansId, ...changements };

    return this.http.put<DestinationApi>(`${this.url}/${id}`, versApi(fusion)).pipe(
      map(depuisApi),
      tap((modifiee) =>
        this._destinations.update((liste) => liste.map((d) => (d.id === id ? modifiee : d))),
      ),
    );
  }

  remove(id: number): Observable<unknown> {
    return this.http
      .delete(`${this.url}/${id}`)
      .pipe(tap(() => this._destinations.update((liste) => liste.filter((d) => d.id !== id))));
  }

  toggleFavori(id: number): Observable<Destination> {
    const actuelle = this.getById(id);
    if (!actuelle) {
      return throwError(() => new Error('Destination introuvable'));
    }
    return this.update(id, { favori: !actuelle.favori });
  }

  // ---------- Méthodes privées ----------

  private sommeBudget(statut: Destination['statut']): number {
    return this._destinations()
      .filter((d) => d.statut === statut)
      .reduce((somme, d) => somme + d.budget, 0);
  }
}
