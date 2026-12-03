import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/**
 * Interceptor : gestion centralisée des erreurs HTTP.
 * Les composants n'ont plus à afficher les erreurs eux-mêmes : une notification apparaît automatiquement.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);
  const auth = inject(AuthService);
  const router = inject(Router);

  return next(req).pipe(
    catchError((erreur: HttpErrorResponse) => {
      const venantDeAuth = req.url.includes('/auth/');

      if (erreur.status === 0) {
        toast.erreur("Le serveur est injoignable. Vérifie que l'API est démarrée.");
      } else if (erreur.status === 401 && !venantDeAuth) {
        // Token absent ou expiré : on ferme la session et on renvoie vers la connexion
        auth.logout();
        toast.erreur('Ta session a expiré. Reconnecte-toi.');
        router.navigate(['/connexion'], { queryParams: { retour: router.url } });
      } else {
        const details: string[] = Array.isArray(erreur.error?.details) ? erreur.error.details : [];
        const message: string = erreur.error?.message ?? 'Une erreur est survenue.';
        toast.erreur(details.length > 0 ? `${message} : ${details.join(' ; ')}` : message);
      }

      return throwError(() => erreur);
    }),
  );
};
