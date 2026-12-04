import { ComponentFixture, TestBed } from '@angular/core/testing';
import { StarRatingComponent } from './star-rating.component';

describe('StarRatingComponent', () => {
  let fixture: ComponentFixture<StarRatingComponent>;
  let composant: StarRatingComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({ imports: [StarRatingComponent] }).compileComponents();
    fixture = TestBed.createComponent(StarRatingComponent);
    composant = fixture.componentInstance;
  });

  function boutons(): HTMLButtonElement[] {
    return Array.from(fixture.nativeElement.querySelectorAll('button.etoile'));
  }

  it("affiche 5 étoiles dont autant d'allumées que la note", () => {
    composant.note = 3;
    fixture.detectChanges();

    expect(boutons().length).toBe(5);
    expect(boutons().filter((b) => b.classList.contains('allumee')).length).toBe(3);
  });

  it('émet la note cliquée en mode éditable', () => {
    composant.editable = true;
    composant.note = 2;
    let recue: number | undefined;
    composant.noteChange.subscribe((n) => (recue = n));
    fixture.detectChanges();

    boutons()[3].click();

    expect(recue).toBe(4);
  });

  it('remet la note à 0 si on reclique sur la même étoile', () => {
    composant.editable = true;
    composant.note = 4;
    let recue: number | undefined;
    composant.noteChange.subscribe((n) => (recue = n));
    fixture.detectChanges();

    boutons()[3].click();

    expect(recue).toBe(0);
  });

  it("n'émet rien en lecture seule", () => {
    composant.note = 2;
    let appels = 0;
    composant.noteChange.subscribe(() => appels++);
    fixture.detectChanges();

    composant.choisir(5);

    expect(appels).toBe(0);
  });
});
