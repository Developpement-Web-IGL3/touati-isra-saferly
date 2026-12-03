import { NgClass, NgStyle } from '@angular/common';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { RouterLink } from '@angular/router';
import {
  COULEURS_CONTINENT,
  Destination,
  libelleStatut,
} from '../../../core/models/destination.model';
import { HoverLiftDirective } from '../../directives/hover-lift.directive';
import { BudgetPipe } from '../../pipes/budget.pipe';
import { DureePipe } from '../../pipes/duree.pipe';
import { SafetyBadgeComponent } from '../safety-badge/safety-badge.component';
import { StarRatingComponent } from '../star-rating/star-rating.component';

/**
 * Carte d'une destination (composant réutilisable).
 * Le parent lui donne la destination (@Input) et la carte prévient quand on clique sur le cœur (@Output).
 */
@Component({
  selector: 'app-destination-card',
  imports: [
    NgClass,
    NgStyle,
    RouterLink,
    HoverLiftDirective,
    BudgetPipe,
    DureePipe,
    SafetyBadgeComponent,
    StarRatingComponent,
  ],
  templateUrl: './destination-card.component.html',
})
export class DestinationCardComponent {
  @Input({ required: true }) destination!: Destination;
  @Output() favoriChange = new EventEmitter<number>();

  get degrade(): string {
    const [debut, fin] = COULEURS_CONTINENT[this.destination.continent];
    return `linear-gradient(135deg, ${debut}, ${fin})`;
  }

  get libelle(): string {
    return libelleStatut(this.destination.statut);
  }
}
