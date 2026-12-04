import { BudgetPipe } from './budget.pipe';
import { DureePipe } from './duree.pipe';

describe('BudgetPipe', () => {
  const pipe = new BudgetPipe();

  it('formate un montant avec séparateur de milliers', () => {
    expect(pipe.transform(1500)).toBe('1 500 €');
    expect(pipe.transform(950)).toBe('950 €');
    expect(pipe.transform(1250000)).toBe('1 250 000 €');
  });

  it('accepte un autre symbole', () => {
    expect(pipe.transform(300, '$')).toBe('300 $');
  });

  it('renvoie une chaîne vide si la valeur est absente', () => {
    expect(pipe.transform(null)).toBe('');
    expect(pipe.transform(undefined)).toBe('');
  });
});

describe('DureePipe', () => {
  const pipe = new DureePipe();

  it('affiche les jours', () => {
    expect(pipe.transform(1)).toBe('1 jour');
    expect(pipe.transform(5)).toBe('5 jours');
  });

  it('affiche les semaines', () => {
    expect(pipe.transform(7)).toBe('1 semaine');
    expect(pipe.transform(14)).toBe('2 semaines');
    expect(pipe.transform(10)).toBe('1 sem. 3 j');
  });

  it('renvoie une chaîne vide pour une durée invalide', () => {
    expect(pipe.transform(0)).toBe('');
    expect(pipe.transform(null)).toBe('');
  });
});
