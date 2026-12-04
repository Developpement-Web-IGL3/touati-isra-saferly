import { Routes } from '@angular/router';
import { ConnexionComponent } from './features/auth/connexion.component';
import { DestinationListComponent } from './features/destinations/list/destination-list.component';
import { HomeComponent } from './features/home/home.component';
import { NotFoundComponent } from './features/not-found/not-found.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'Saferly · Accueil' },
  { path: 'connexion', component: ConnexionComponent, title: 'Saferly · Connexion' },
  {
    path: 'destinations',
    loadChildren: () =>
      import('./features/destinations/destinations.routes').then((m) => m.DESTINATIONS_ROUTES),
  },
  // Même composant que la liste, mais la donnée de route active le filtre « favoris »
  {
    path: 'favoris',
    component: DestinationListComponent,
    data: { favorisOnly: true },
    title: 'Saferly · Favoris',
  },
  { path: '**', component: NotFoundComponent, title: 'Saferly · Page introuvable' },
];
