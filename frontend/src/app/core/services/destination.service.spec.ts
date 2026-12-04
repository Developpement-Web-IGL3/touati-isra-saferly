import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { DestinationApi, NouvelleDestination } from '../models/destination.model';
import { DestinationService } from './destination.service';

const ROME: DestinationApi = {
  id: 1,
  city: 'Rome',
  country: 'Italie',
  continent: 'Europe',
  description: 'Colisée et fontaine de Trevi.',
  budget: 750,
  duration: 5,
  status: 'visited',
  rating: 5,
  is_favorite: false,
  emoji: '🏛️',
  departure_date: null,
  image_url: null,
  safety_score: 4,
};

const TOKYO: DestinationApi = {
  ...ROME,
  id: 2,
  city: 'Tokyo',
  country: 'Japon',
  continent: 'Asie',
  budget: 2800,
  duration: 10,
  status: 'planned',
  rating: null,
  departure_date: '2999-04-10',
  safety_score: 2,
};

const LISBONNE: NouvelleDestination = {
  ville: 'Lisbonne',
  pays: 'Portugal',
  continent: 'Europe',
  emoji: '🌅',
  description: 'Tramways jaunes et pasteis de nata.',
  budget: 800,
  dureeJours: 4,
  statut: 'reve',
  note: 0,
  favori: false,
  securite: 4,
};

describe('DestinationService', () => {
  let service: DestinationService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    service = TestBed.inject(DestinationService);

    // Le service charge la liste dès sa création
    http.expectOne('/api/destinations').flush([ROME, TOKYO]);
  });

  afterEach(() => http.verify());

  it('convertit les données de l\'API vers le modèle de l\'application', () => {
    const rome = service.getById(1);

    expect(service.chargement()).toBe(false);
    expect(rome?.ville).toBe('Rome');
    expect(rome?.statut).toBe('visite');
    expect(rome?.securite).toBe(4);
    expect(service.getById(2)?.statut).toBe('planifie');
    expect(service.getById(2)?.dateDepart).toBe('2999-04-10');
  });

  it('calcule les valeurs dérivées (budget planifié, sécurité moyenne, à surveiller)', () => {
    expect(service.total()).toBe(2);
    expect(service.budgetPlanifie()).toBe(2800);
    expect(service.securiteMoyenne()).toBe(3);
    expect(service.aSurveiller().map((d) => d.ville)).toEqual(['Tokyo']);
    expect(service.prochaineDestination()?.ville).toBe('Tokyo');
  });

  it('ajoute une destination avec une requête POST', () => {
    let creee: number | undefined;
    service.add(LISBONNE).subscribe((d) => (creee = d.id));

    const requete = http.expectOne('/api/destinations');
    expect(requete.request.method).toBe('POST');
    expect(requete.request.body.city).toBe('Lisbonne');
    expect(requete.request.body.status).toBe('dream');
    requete.flush({ ...ROME, id: 3, city: 'Lisbonne', country: 'Portugal', status: 'dream', rating: 0 });

    expect(creee).toBe(3);
    expect(service.total()).toBe(3);
  });

  it('modifie une destination avec un PUT complet', () => {
    service.toggleFavori(1).subscribe();

    const requete = http.expectOne('/api/destinations/1');
    expect(requete.request.method).toBe('PUT');
    expect(requete.request.body.is_favorite).toBe(true);
    expect(requete.request.body.city).toBe('Rome'); // les autres champs sont renvoyés aussi
    requete.flush({ ...ROME, is_favorite: true });

    expect(service.getById(1)?.favori).toBe(true);
    expect(service.favoris().length).toBe(1);
  });

  it('supprime une destination avec une requête DELETE', () => {
    service.remove(2).subscribe();

    const requete = http.expectOne('/api/destinations/2');
    expect(requete.request.method).toBe('DELETE');
    requete.flush({ message: 'Destination supprimée avec succès' });

    expect(service.getById(2)).toBeUndefined();
  });

  it('signale une erreur si l\'API ne répond pas', () => {
    service.charger();
    http.expectOne('/api/destinations').flush('boom', { status: 500, statusText: 'Server Error' });

    expect(service.erreur()).not.toBeNull();
    expect(service.chargement()).toBe(false);
  });
});
