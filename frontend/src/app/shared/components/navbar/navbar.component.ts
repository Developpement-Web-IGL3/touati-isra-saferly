import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { DestinationService } from '../../../core/services/destination.service';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './navbar.component.html',
})
export class NavbarComponent {
  private readonly destinations = inject(DestinationService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);
  protected readonly theme = inject(ThemeService);

  // Valeur calculée : le badge se met à jour tout seul quand les favoris changent
  protected readonly nbFavoris = computed(() => this.destinations.favoris().length);

  protected deconnecter(): void {
    this.auth.logout();
    this.router.navigate(['/']);
  }
}
