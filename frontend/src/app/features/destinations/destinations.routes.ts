import { Routes } from '@angular/router';
import { authGuard, idValideGuard, sortieFormulaireGuard } from '../../core/guards/guards';
import { DestinationDetailComponent } from './detail/destination-detail.component';
import { DestinationFormComponent } from './form/destination-form.component';
import { DestinationListComponent } from './list/destination-list.component';

// Routes de la fonctionnalité « destinations » (chargées à la demande : lazy loading)
export const DESTINATIONS_ROUTES: Routes = [
  { path: '', component: DestinationListComponent, title: 'Saferly · Destinations' },
  {
    path: 'nouvelle',
    component: DestinationFormComponent,
    canActivate: [authGuard],
    canDeactivate: [sortieFormulaireGuard],
    title: 'Saferly · Nouvelle destination',
  },
  {
    path: ':id',
    component: DestinationDetailComponent,
    canActivate: [idValideGuard],
    title: 'Saferly · Détail',
  },
  {
    path: ':id/modifier',
    component: DestinationFormComponent,
    canActivate: [idValideGuard, authGuard],
    canDeactivate: [sortieFormulaireGuard],
    title: 'Saferly · Modifier',
  },
];
