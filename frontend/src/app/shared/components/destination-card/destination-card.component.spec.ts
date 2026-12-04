import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Destination } from '../../../core/models/destination.model';
import { DestinationCardComponent } from './destination-card.component';

const PARIS: Destination = {
  id: 1,
  ville: 'Paris',
  pays: 'France',
  continent: 'Europe',
  emoji: '🗼',
  description: 'La ville lumière.',
  budget: 1500,
  dureeJours: 7,
  statut: 'visite',
  note: 4,
  favori: false,
  securite: 4,
};

describe('DestinationCardComponent', () => {
  let fixture: ComponentFixture<DestinationCardComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DestinationCardComponent],
      providers: [provideRouter([])],
    }).compileComponents();

    fixture = TestBed.createComponent(DestinationCardComponent);
    fixture.componentInstance.destination = PARIS;
    fixture.detectChanges();
  });

  it('affiche la ville, le budget et la durée formatés par les pipes', () => {
    const texte: string = fixture.nativeElement.textContent;

    expect(texte).toContain('Paris');
    expect(texte).toContain('1 500 €');
    expect(texte).toContain('1 semaine');
  });

  it("affiche l'indice de sécurité", () => {
    expect(fixture.nativeElement.querySelector('.securite')?.textContent).toContain('4/5');
  });

  it("émet l'identifiant quand on clique sur le cœur", () => {
    let recu: number | undefined;
    fixture.componentInstance.favoriChange.subscribe((id) => (recu = id));

    fixture.nativeElement.querySelector('button.coeur').click();

    expect(recu).toBe(1);
  });
});
