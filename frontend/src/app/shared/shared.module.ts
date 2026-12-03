import { NgModule } from '@angular/core';
import { DestinationCardComponent } from './components/destination-card/destination-card.component';
import { SafetyBadgeComponent } from './components/safety-badge/safety-badge.component';
import { StarRatingComponent } from './components/star-rating/star-rating.component';
import { StatCardComponent } from './components/stat-card/stat-card.component';
import { HoverLiftDirective } from './directives/hover-lift.directive';
import { BudgetPipe } from './pipes/budget.pipe';
import { DureePipe } from './pipes/duree.pipe';

const ELEMENTS_PARTAGES = [
  StarRatingComponent,
  StatCardComponent,
  SafetyBadgeComponent,
  DestinationCardComponent,
  HoverLiftDirective,
  BudgetPipe,
  DureePipe,
];

/**
 * Module partagé : regroupe tout ce qui est réutilisable dans plusieurs pages.
 * Les pages n'ont qu'à importer SharedModule pour utiliser ces composants, pipes et directives.
 * (Ce sont des éléments « standalone » : le module sert ici de raccourci d'organisation.)
 */
@NgModule({
  imports: ELEMENTS_PARTAGES,
  exports: ELEMENTS_PARTAGES,
})
export class SharedModule {}
