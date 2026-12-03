import { Component, inject } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

/** Affiche les notifications du ToastService (en bas à droite de l'écran). */
@Component({
  selector: 'app-toasts',
  template: `
    <div class="toasts" aria-live="polite">
      @for (toast of service.toasts(); track toast.id) {
        <div class="toast" [class]="'toast toast-' + toast.type" role="status">
          <span>{{ toast.message }}</span>
          <button type="button" class="toast-fermer" aria-label="Fermer" (click)="service.fermer(toast.id)">
            ×
          </button>
        </div>
      }
    </div>
  `,
})
export class ToastsComponent {
  protected readonly service = inject(ToastService);
}
