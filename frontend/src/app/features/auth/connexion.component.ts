import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { Observable } from 'rxjs';
import { ReponseAuth } from '../../core/models/auth.model';
import { AuthService } from '../../core/services/auth.service';
import { ToastService } from '../../core/services/toast.service';
import { motDePasseFort, motsDePasseIdentiques } from '../../core/validators/custom-validators';

type Mode = 'connexion' | 'inscription';

/** Page de connexion et d'inscription (deux formulaires réactifs dans la même page). */
@Component({
  selector: 'app-connexion',
  imports: [ReactiveFormsModule],
  templateUrl: './connexion.component.html',
})
export class ConnexionComponent {
  private readonly fb = inject(NonNullableFormBuilder);
  private readonly auth = inject(AuthService);
  private readonly toast = inject(ToastService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  protected readonly mode = signal<Mode>('connexion');
  protected readonly enCours = signal(false);

  protected readonly formConnexion = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
  });

  protected readonly formInscription = this.fb.group(
    {
      username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(30), Validators.pattern(/^[\w.-]+$/)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, motDePasseFort]],
      confirmation: ['', Validators.required],
    },
    { validators: motsDePasseIdentiques },
  );

  protected changerMode(mode: Mode): void {
    this.mode.set(mode);
  }

  protected seConnecter(): void {
    if (this.formConnexion.invalid) {
      this.formConnexion.markAllAsTouched();
      return;
    }
    this.terminer(this.auth.login(this.formConnexion.getRawValue()));
  }

  protected sInscrire(): void {
    if (this.formInscription.invalid) {
      this.formInscription.markAllAsTouched();
      return;
    }
    const { username, email, password } = this.formInscription.getRawValue();
    this.terminer(this.auth.inscrire({ username, email, password }));
  }

  private terminer(requete: Observable<ReponseAuth>): void {
    this.enCours.set(true);
    requete.subscribe({
      next: (reponse) => {
        this.enCours.set(false);
        this.toast.succes(`Bienvenue ${reponse.user.username} !`);
        const retour = this.route.snapshot.queryParamMap.get('retour');
        // On ne redirige que vers une page interne (pas vers un site externe)
        this.router.navigateByUrl(retour && retour.startsWith('/') && !retour.startsWith('//') ? retour : '/');
      },
      error: () => this.enCours.set(false),
    });
  }
}
