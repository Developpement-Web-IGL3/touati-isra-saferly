import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CONTINENTS, Continent, STATUTS, Statut } from '../../../core/models/destination.model';
import { AuthService } from '../../../core/services/auth.service';
import { DestinationService } from '../../../core/services/destination.service';
import { SharedModule } from '../../../shared/shared.module';

type Tri = 'ville' | 'note' | 'budget' | 'securite';

@Component({
  selector: 'app-destination-list',
  imports: [FormsModule, RouterLink, SharedModule],
  templateUrl: './destination-list.component.html',
})
export class DestinationListComponent {
  private readonly service = inject(DestinationService);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  // Cette même page sert pour « Destinations » et pour « Favoris » (donnée de route)
  protected readonly favorisSeulement = !!this.route.snapshot.data['favorisOnly'];

  protected readonly continents = CONTINENTS;
  protected readonly statuts = STATUTS;
  protected readonly chargement = this.service.chargement;
  protected readonly erreur = this.service.erreur;

  // Filtres : chaque filtre est un signal
  protected readonly recherche = signal('');
  protected readonly statut = signal<Statut | 'tous'>('tous');
  protected readonly continent = signal<Continent | 'tous'>('tous');
  protected readonly tri = signal<Tri>('ville');
  protected readonly securiteMin = signal(1);

  // Le résultat est recalculé automatiquement dès qu'un filtre ou la liste change
  protected readonly resultats = computed(() => {
    const terme = this.recherche().trim().toLowerCase();

    const liste = this.service
      .destinations()
      .filter((d) => !this.favorisSeulement || d.favori)
      .filter((d) => this.statut() === 'tous' || d.statut === this.statut())
      .filter((d) => this.continent() === 'tous' || d.continent === this.continent())
      .filter((d) => d.securite >= this.securiteMin())
      .filter(
        (d) =>
          !terme || d.ville.toLowerCase().includes(terme) || d.pays.toLowerCase().includes(terme),
      );

    switch (this.tri()) {
      case 'note':
        return liste.sort((a, b) => b.note - a.note);
      case 'budget':
        return liste.sort((a, b) => a.budget - b.budget);
      case 'securite':
        return liste.sort((a, b) => b.securite - a.securite);
      default:
        return liste.sort((a, b) => a.ville.localeCompare(b.ville, 'fr'));
    }
  });

  protected readonly budgetTotal = computed(() =>
    this.resultats().reduce((somme, d) => somme + d.budget, 0),
  );

  protected basculerFavori(id: number): void {
    if (this.auth.exigerConnexion()) {
      this.service.toggleFavori(id).subscribe({ error: () => undefined });
    }
  }

  protected recharger(): void {
    this.service.charger();
  }

  protected reinitialiserFiltres(): void {
    this.recherche.set('');
    this.statut.set('tous');
    this.continent.set('tous');
    this.tri.set('ville');
    this.securiteMin.set(1);
  }
}
