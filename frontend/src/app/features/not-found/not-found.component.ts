import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div class="vide vide-grand">
      <span aria-hidden="true">🗺️</span>
      <h1>Oups, tu t'es perdu !</h1>
      <p>Cette page n'existe pas.</p>
      <a routerLink="/" class="btn btn-primary">Retour à l'accueil</a>
    </div>
  `,
})
export class NotFoundComponent {}
