import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from './auth.service';

const REPONSE_ADMIN = {
  token: 'abc.def.ghi',
  user: { id: 1, username: 'admin', email: 'admin@saferly.local', role: 'admin' },
};

describe('AuthService', () => {
  let service: AuthService;
  let http: HttpTestingController;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])],
    });
    service = TestBed.inject(AuthService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('démarre déconnecté', () => {
    expect(service.estConnecte()).toBe(false);
    expect(service.token()).toBeNull();
    expect(service.estAdmin()).toBe(false);
  });

  it('ouvre une session après une connexion réussie', () => {
    service.login({ email: 'admin@saferly.local', password: 'Admin1234' }).subscribe();

    const requete = http.expectOne('/api/auth/login');
    expect(requete.request.method).toBe('POST');
    requete.flush(REPONSE_ADMIN);

    expect(service.estConnecte()).toBe(true);
    expect(service.token()).toBe('abc.def.ghi');
    expect(service.estAdmin()).toBe(true);
    expect(localStorage.getItem('saferly.auth')).toContain('abc.def.ghi');
  });

  it('ferme la session à la déconnexion', () => {
    service.login({ email: 'admin@saferly.local', password: 'Admin1234' }).subscribe();
    http.expectOne('/api/auth/login').flush(REPONSE_ADMIN);

    service.logout();

    expect(service.estConnecte()).toBe(false);
    expect(localStorage.getItem('saferly.auth')).toBeNull();
  });

  it('ne donne pas les droits admin à un simple utilisateur', () => {
    service.inscrire({ username: 'sarra', email: 'sarra@example.com', password: 'Voyage2027' }).subscribe();
    http.expectOne('/api/auth/register').flush({
      token: 'tok',
      user: { id: 2, username: 'sarra', email: 'sarra@example.com', role: 'user' },
    });

    expect(service.estConnecte()).toBe(true);
    expect(service.estAdmin()).toBe(false);
  });
});
