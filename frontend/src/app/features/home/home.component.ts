import { DatePipe } from '@angular/common';
import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { DestinationService } from '../../core/services/destination.service';
import { SharedModule } from '../../shared/shared.module';

@Component({
  selector: 'app-home',
  imports: [RouterLink, DatePipe, SharedModule],
  templateUrl: './home.component.html',
})
export class HomeComponent {
  private readonly service = inject(DestinationService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  // On réutilise les signaux calculés du service
  protected readonly chargement = this.service.chargement;
  protected readonly erreur = this.service.erreur;
  protected readonly total = this.service.total;
  protected readonly nbPaysVisites = this.service.nbPaysVisites;
  protected readonly budgetPlanifie = this.service.budgetPlanifie;
  protected readonly securiteMoyenne = this.service.securiteMoyenne;
  protected readonly aSurveiller = this.service.aSurveiller;
  protected readonly prochaine = this.service.prochaineDestination;
  protected readonly meilleures = this.service.meilleuresNotes;

  protected readonly aDesReves = computed(
    () => this.service.destinations().filter((d) => d.statut === 'reve').length > 0,
  );

  protected readonly joursRestants = computed(() => {
    const date = this.prochaine()?.dateDepart;
    if (!date) {
      return 0;
    }
    const ms = new Date(date).getTime() - Date.now();
    return Math.max(0, Math.ceil(ms / 86_400_000));
  });

  /** Bouton « Surprends-moi » : ouvre une destination de rêve au hasard */
  protected surprise(): void {
    const reves = this.service.destinations().filter((d) => d.statut === 'reve');
    if (reves.length === 0) {
      return;
    }
    const choix = reves[Math.floor(Math.random() * reves.length)];
    this.router.navigate(['/destinations', choix.id]);
  }

  protected basculerFavori(id: number): void {
    if (this.auth.exigerConnexion()) {
      this.service.toggleFavori(id).subscribe({ error: () => undefined });
    }
  }

  protected recharger(): void {
    this.service.charger();
  }
}
