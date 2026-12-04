import { AbstractControl, ValidationErrors } from '@angular/forms';

/** Validateur personnalisé (sur un champ) : refuse les chiffres dans un nom de ville ou de pays. */
export function sansChiffres(control: AbstractControl): ValidationErrors | null {
  const valeur = control.value as string | null;
  return valeur && /\d/.test(valeur) ? { chiffres: true } : null;
}

/** Validateur personnalisé : numéro de téléphone (ex. 112, +33 1 23 45 67 89). */
export function telephoneValide(control: AbstractControl): ValidationErrors | null {
  const valeur = (control.value as string | null)?.trim();
  if (!valeur) {
    return null; // c'est « required » qui s'en occupe
  }
  const chiffres = valeur.match(/\d/g)?.length ?? 0;
  return /^\+?[0-9 ().-]{2,20}$/.test(valeur) && chiffres >= 2 ? null : { telephone: true };
}

/** Validateur personnalisé : mot de passe d'au moins 8 caractères avec une lettre et un chiffre. */
export function motDePasseFort(control: AbstractControl): ValidationErrors | null {
  const valeur = (control.value as string | null) ?? '';
  if (!valeur) {
    return null;
  }
  return valeur.length >= 8 && /[A-Za-z]/.test(valeur) && /\d/.test(valeur) ? null : { faible: true };
}

/** Validateur de formulaire : les deux mots de passe doivent être identiques. */
export function motsDePasseIdentiques(groupe: AbstractControl): ValidationErrors | null {
  const motDePasse = groupe.get('password')?.value;
  const confirmation = groupe.get('confirmation')?.value;
  return motDePasse === confirmation ? null : { differents: true };
}

/**
 * Validateur de formulaire :
 * si le voyage est « planifié », une date de départ dans le futur est obligatoire.
 */
export function dateDepartCoherente(groupe: AbstractControl): ValidationErrors | null {
  const statut = groupe.get('statut')?.value;
  const date = groupe.get('dateDepart')?.value as string | null | undefined;

  if (statut !== 'planifie') {
    return null;
  }
  if (!date) {
    return { dateManquante: true };
  }

  const aujourdhui = new Date();
  aujourdhui.setHours(0, 0, 0, 0);
  return new Date(date) < aujourdhui ? { datePassee: true } : null;
}
