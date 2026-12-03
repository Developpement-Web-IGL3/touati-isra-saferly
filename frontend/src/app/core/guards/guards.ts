import { inject } from '@angular/core';
import { CanActivateFn, CanDeactivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/** Interface que le composant formulaire implémente pour dire s'il a des modifications. */
export interface AvecModifications {
  aDesModifications(): boolean;
}

/** Guard : empêche de quitter le formulaire par erreur. */
export const sortieFormulaireGuard: CanDeactivateFn<AvecModifications> = (composant) =>
  !composant.aDesModifications() ||
  window.confirm('Quitter sans enregistrer ? Tes modifications seront perdues.');

/** Guard : si l'identifiant dans l'URL n'est pas un nombre valide, on redirige. */
export const idValideGuard: CanActivateFn = (route) => {
  const id = Number(route.paramMap.get('id'));
  return Number.isInteger(id) && id > 0 ? true : inject(Router).createUrlTree(['/destinations']);
};

/** Guard d'authentification : réserve une page aux utilisateurs connectés. */
export const authGuard: CanActivateFn = (_route, state) => {
  const auth = inject(AuthService);
  if (auth.estConnecte()) {
    return true;
  }
  inject(ToastService).info('Connecte-toi pour accéder à cette page.');
  return inject(Router).createUrlTree(['/connexion'], { queryParams: { retour: state.url } });
};

/** Guard de rôle : réserve une page aux utilisateurs ayant l'un des rôles donnés. */
export const roleGuard =
  (...roles: string[]): CanActivateFn =>
  () => {
    const utilisateur = inject(AuthService).utilisateur();
    if (utilisateur && roles.includes(utilisateur.role)) {
      return true;
    }
    inject(ToastService).erreur("Accès refusé : cette page est réservée à l'administrateur.");
    return inject(Router).createUrlTree(['/']);
  };
