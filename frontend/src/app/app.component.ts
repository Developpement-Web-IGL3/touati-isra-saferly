import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './core/services/theme.service';
import { NavbarComponent } from './shared/components/navbar/navbar.component';
import { ToastsComponent } from './shared/components/toasts/toasts.component';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, NavbarComponent, ToastsComponent],
  template: `
    <a class="lien-evitement" href="#contenu">Aller au contenu</a>
    <app-navbar />
    <main id="contenu" class="conteneur">
      <router-outlet />
    </main>
    <footer class="pied">Saferly · Projet Angular · Voyage loin, voyage sûr 🛡️</footer>
    <app-toasts />
  `,
})
export class AppComponent {
  // Le simple fait d'injecter le service applique le thème enregistré dès le démarrage
  private readonly theme = inject(ThemeService);
}
