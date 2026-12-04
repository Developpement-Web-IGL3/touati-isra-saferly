import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';
import { authInterceptor } from './auth.interceptor';
import { errorInterceptor } from './error.interceptor';

describe('Interceptors HTTP', () => {
  let client: HttpClient;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor, errorInterceptor])),
        provideHttpClientTesting(),
        provideRouter([{ path: 'connexion', children: [] }]),
      ],
    });
    client = TestBed.inject(HttpClient);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('n\'ajoute pas d\'en-tête Authorization quand on n\'est pas connecté', () => {
    client.get('/api/destinations').subscribe();

    const requete = http.expectOne('/api/destinations');
    expect(requete.request.headers.has('Authorization')).toBe(false);
    requete.flush([]);
  });

  it('ajoute le token JWT aux requêtes vers l\'API une fois connecté', () => {
    TestBed.inject(AuthService).login({ email: 'a@b.fr', password: 'Motdepasse1' }).subscribe();
    http.expectOne('/api/auth/login').flush({
      token: 'mon-token',
      user: { id: 1, username: 'a', email: 'a@b.fr', role: 'user' },
    });

    client.get('/api/destinations').subscribe();

    const requete = http.expectOne('/api/destinations');
    expect(requete.request.headers.get('Authorization')).toBe('Bearer mon-token');
    requete.flush([]);
  });

  it('affiche le message de l\'API dans une notification en cas d\'erreur', () => {
    const toast = TestBed.inject(ToastService);
    let erreurRecue = false;

    client.get('/api/destinations/99').subscribe({ error: () => (erreurRecue = true) });
    http
      .expectOne('/api/destinations/99')
      .flush({ message: 'Destination introuvable' }, { status: 404, statusText: 'Not Found' });

    expect(erreurRecue).toBe(true);
    expect(toast.toasts().length).toBe(1);
    expect(toast.toasts()[0].message).toBe('Destination introuvable');
    expect(toast.toasts()[0].type).toBe('erreur');
  });

  it('prévient quand le serveur est injoignable', () => {
    const toast = TestBed.inject(ToastService);

    client.get('/api/destinations').subscribe({ error: () => undefined });
    http.expectOne('/api/destinations').error(new ProgressEvent('error'));

    expect(toast.toasts()[0].message).toContain('injoignable');
  });

  it('ferme la session quand l\'API répond 401 (token expiré)', () => {
    const auth = TestBed.inject(AuthService);
    auth.login({ email: 'a@b.fr', password: 'Motdepasse1' }).subscribe();
    http.expectOne('/api/auth/login').flush({
      token: 'vieux-token',
      user: { id: 1, username: 'a', email: 'a@b.fr', role: 'user' },
    });
    expect(auth.estConnecte()).toBe(true);

    client.post('/api/destinations', {}).subscribe({ error: () => undefined });
    http
      .expectOne('/api/destinations')
      .flush({ message: 'Token invalide ou expiré' }, { status: 401, statusText: 'Unauthorized' });

    expect(auth.estConnecte()).toBe(false);
  });
});
