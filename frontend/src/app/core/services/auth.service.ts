import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Identifiants, Inscription, ReponseAuth, Utilisateur } from '../models/auth.model';
import { ToastService } from './toast.service';

const CLE = 'saferly.auth';

interface Session {
  token: string;
  utilisateur: Utilisateur;
}

/** Authentification : connexion, inscription et session (token JWT) gérées avec des signals. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly toast = inject(ToastService);

  private readonly session = signal<Session | null>(this.lireSession());

  readonly token = computed(() => this.session()?.token ?? null);
  readonly utilisateur = computed(() => this.session()?.utilisateur ?? null);
  readonly estConnecte = computed(() => this.session() !== null);
  readonly estAdmin = computed(() => this.session()?.utilisateur.role === 'admin');

  login(identifiants: Identifiants): Observable<ReponseAuth> {
    return this.http
      .post<ReponseAuth>(`${API_URL}/auth/login`, identifiants)
      .pipe(tap((reponse) => this.ouvrirSession(reponse)));
  }

  inscrire(donnees: Inscription): Observable<ReponseAuth> {
    return this.http
      .post<ReponseAuth>(`${API_URL}/auth/register`, donnees)
      .pipe(tap((reponse) => this.ouvrirSession(reponse)));
  }

  logout(): void {
    this.session.set(null);
    try {
      localStorage.removeItem(CLE);
    } catch {
      // ignoré
    }
  }

  /**
   * Utilisé avant une action d'écriture : si l'utilisateur n'est pas connecté,
   * on l'informe, on l'envoie vers la page de connexion et on renvoie false.
   */
  exigerConnexion(): boolean {
    if (this.estConnecte()) {
      return true;
    }
    this.toast.info('Connecte-toi pour effectuer cette action.');
    this.router.navigate(['/connexion'], { queryParams: { retour: this.router.url } });
    return false;
  }

  private ouvrirSession(reponse: ReponseAuth): void {
    const session: Session = { token: reponse.token, utilisateur: reponse.user };
    this.session.set(session);
    try {
      localStorage.setItem(CLE, JSON.stringify(session));
    } catch {
      // ignoré
    }
  }

  private lireSession(): Session | null {
    try {
      const brut = localStorage.getItem(CLE);
      return brut ? (JSON.parse(brut) as Session) : null;
    } catch {
      return null;
    }
  }
}
