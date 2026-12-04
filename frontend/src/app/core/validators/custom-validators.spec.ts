import { FormControl, FormGroup } from '@angular/forms';
import {
  dateDepartCoherente,
  motDePasseFort,
  motsDePasseIdentiques,
  sansChiffres,
  telephoneValide,
} from './custom-validators';

describe('sansChiffres', () => {
  it('accepte un nom sans chiffres', () => {
    expect(sansChiffres(new FormControl('Paris'))).toBeNull();
  });

  it('refuse un nom avec un chiffre', () => {
    expect(sansChiffres(new FormControl('Paris2'))).toEqual({ chiffres: true });
  });

  it("accepte une valeur vide (c'est « required » qui s'en occupe)", () => {
    expect(sansChiffres(new FormControl(''))).toBeNull();
  });
});

describe('telephoneValide', () => {
  it('accepte les numéros d\'urgence courts et les numéros internationaux', () => {
    expect(telephoneValide(new FormControl('17'))).toBeNull();
    expect(telephoneValide(new FormControl('112'))).toBeNull();
    expect(telephoneValide(new FormControl('+33 1 45 53 88 10'))).toBeNull();
  });

  it('refuse les lettres', () => {
    expect(telephoneValide(new FormControl('abc'))).toEqual({ telephone: true });
    expect(telephoneValide(new FormControl('12a45'))).toEqual({ telephone: true });
  });
});

describe('motDePasseFort', () => {
  it('exige 8 caractères avec une lettre et un chiffre', () => {
    expect(motDePasseFort(new FormControl('Voyage2027'))).toBeNull();
    expect(motDePasseFort(new FormControl('court1'))).toEqual({ faible: true });
    expect(motDePasseFort(new FormControl('sansaucunchiffre'))).toEqual({ faible: true });
    expect(motDePasseFort(new FormControl('12345678'))).toEqual({ faible: true });
  });
});

describe('motsDePasseIdentiques', () => {
  const groupe = (a: string, b: string) =>
    new FormGroup({ password: new FormControl(a), confirmation: new FormControl(b) });

  it('valide deux mots de passe identiques', () => {
    expect(motsDePasseIdentiques(groupe('Voyage2027', 'Voyage2027'))).toBeNull();
  });

  it('refuse deux mots de passe différents', () => {
    expect(motsDePasseIdentiques(groupe('Voyage2027', 'Voyage2028'))).toEqual({ differents: true });
  });
});

describe('dateDepartCoherente', () => {
  function groupe(statut: string, dateDepart: string): FormGroup {
    return new FormGroup({ statut: new FormControl(statut), dateDepart: new FormControl(dateDepart) });
  }

  it("ne demande pas de date si le voyage n'est pas planifié", () => {
    expect(dateDepartCoherente(groupe('reve', ''))).toBeNull();
  });

  it('exige une date pour un voyage planifié', () => {
    expect(dateDepartCoherente(groupe('planifie', ''))).toEqual({ dateManquante: true });
  });

  it('refuse une date passée', () => {
    expect(dateDepartCoherente(groupe('planifie', '2000-01-01'))).toEqual({ datePassee: true });
  });

  it('accepte une date future', () => {
    expect(dateDepartCoherente(groupe('planifie', '2999-01-01'))).toBeNull();
  });
});
