import { Injectable, effect, signal } from '@angular/core';

const CLE = 'saferly.theme';

/** Mode clair / sombre, mémorisé dans le navigateur. */
@Injectable({ providedIn: 'root' })
export class ThemeService {
  readonly sombre = signal(this.themeInitial());

  constructor() {
    effect(() => {
      const sombre = this.sombre();
      document.documentElement.dataset['theme'] = sombre ? 'dark' : 'light';
      try {
        localStorage.setItem(CLE, sombre ? 'dark' : 'light');
      } catch {
        // stockage indisponible : on ignore
      }
    });
  }

  basculer(): void {
    this.sombre.update((valeur) => !valeur);
  }

  private themeInitial(): boolean {
    try {
      const enregistre = localStorage.getItem(CLE);
      if (enregistre) {
        return enregistre === 'dark';
      }
    } catch {
      // stockage indisponible : on regarde la préférence du système
    }
    return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
  }
}
