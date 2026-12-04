import { TestBed } from '@angular/core/testing';
import { niveauSecurite } from '../../../core/models/destination.model';
import { SafetyBadgeComponent } from './safety-badge.component';

describe('niveauSecurite', () => {
  it("associe un libellé et une classe à chaque indice", () => {
    expect(niveauSecurite(5).libelle).toBe('Très sûre');
    expect(niveauSecurite(3).libelle).toBe('Vigilance');
    expect(niveauSecurite(1).classe).toBe('deconseillee');
  });
});

describe('SafetyBadgeComponent', () => {
  function creer(score: number, compact = false) {
    const fixture = TestBed.createComponent(SafetyBadgeComponent);
    fixture.componentRef.setInput('score', score);
    fixture.componentRef.setInput('compact', compact);
    fixture.detectChanges();
    return fixture.nativeElement as HTMLElement;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ imports: [SafetyBadgeComponent] });
  });

  it('affiche le score, le libellé et la couleur du niveau', () => {
    const badge = creer(2).querySelector('.securite') as HTMLElement;

    expect(badge.textContent).toContain('2/5');
    expect(badge.textContent).toContain('Prudence');
    expect(badge.classList.contains('securite-prudence')).toBe(true);
  });

  it('masque le libellé en mode compact', () => {
    const badge = creer(5, true).querySelector('.securite') as HTMLElement;

    expect(badge.textContent).toContain('5/5');
    expect(badge.textContent).not.toContain('Très sûre');
  });
});
