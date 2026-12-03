import { Injectable, signal } from '@angular/core';

export type TypeToast = 'succes' | 'erreur' | 'info';

export interface Toast {
  id: number;
  type: TypeToast;
  message: string;
}

/** Petites notifications temporaires (succès, erreur, information). */
@Injectable({ providedIn: 'root' })
export class ToastService {
  private prochainId = 1;
  private readonly _toasts = signal<Toast[]>([]);
  readonly toasts = this._toasts.asReadonly();

  succes(message: string): void {
    this.afficher('succes', message);
  }

  erreur(message: string): void {
    this.afficher('erreur', message);
  }

  info(message: string): void {
    this.afficher('info', message);
  }

  fermer(id: number): void {
    this._toasts.update((liste) => liste.filter((t) => t.id !== id));
  }

  private afficher(type: TypeToast, message: string): void {
    const id = this.prochainId++;
    this._toasts.update((liste) => [...liste, { id, type, message }]);
    setTimeout(() => this.fermer(id), 4500);
  }
}
