import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { COULEURS_CONTINENT, libelleStatut } from '../../../core/models/destination.model';
import { AuthService } from '../../../core/services/auth.service';
import { DestinationService } from '../../../core/services/destination.service';
import { ToastService } from '../../../core/services/toast.service';
import { SharedModule } from '../../../shared/shared.module';
import { AvisSectionComponent } from '../sections/avis-section.component';
import { ChecklistComponent } from '../sections/checklist.component';
import { ContactsSectionComponent } from '../sections/contacts-section.component';

@Component({
  selector: 'app-destination-detail',
  imports: [
    RouterLink,
    DatePipe,
    SharedModule,
    AvisSectionComponent,
    ContactsSectionComponent,
    ChecklistComponent,
  ],
  templateUrl: './destination-detail.component.html',
})
export class DestinationDetailComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly service = inject(DestinationService);
  private readonly toast = inject(ToastService);
  protected readonly auth = inject(AuthService);

  protected readonly chargement = this.service.chargement;

  // Paramètre de route (:id) transformé en signal
  private readonly id = toSignal(this.route.paramMap.pipe(map((p) => Number(p.get('id')))), {
    initialValue: NaN,
  });

  protected readonly destination = computed(() => this.service.getById(this.id()));

  protected readonly coutParJour = computed(() => {
    const d = this.destination();
    return d ? Math.round(d.budget / d.dureeJours) : 0;
  });

  protected readonly degrade = computed(() => {
    const d = this.destination();
    if (!d) {
      return '';
    }
    const [debut, fin] = COULEURS_CONTINENT[d.continent];
    return `linear-gradient(135deg, ${debut}, ${fin})`;
  });

  // Affiche la demande de confirmation avant suppression
  protected readonly confirmationSuppression = signal(false);

  protected readonly libelle = libelleStatut;

  protected changerNote(id: number, note: number): void {
    if (this.auth.exigerConnexion()) {
      this.service.update(id, { note }).subscribe({ error: () => undefined });
    }
  }

  protected basculerFavori(id: number): void {
    if (this.auth.exigerConnexion()) {
      this.service.toggleFavori(id).subscribe({ error: () => undefined });
    }
  }

  protected marquerVisitee(id: number): void {
    if (this.auth.exigerConnexion()) {
      this.service.update(id, { statut: 'visite', dateDepart: undefined }).subscribe({
        next: () => this.toast.succes('Bravo, une destination de plus à ton palmarès !'),
        error: () => undefined,
      });
    }
  }

  protected supprimer(id: number): void {
    this.service.remove(id).subscribe({
      next: () => {
        this.toast.succes('Destination supprimée.');
        this.router.navigate(['/destinations']);
      },
      error: () => this.confirmationSuppression.set(false),
    });
  }
}
