import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_URL } from '../config/api.config';
import { CategorieContact, Contact, ContactApi, contactDepuisApi } from '../models/contact.model';

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/contacts`;

  lister(destinationId: number): Observable<Contact[]> {
    return this.http
      .get<ContactApi[]>(this.url, { params: { destination_id: destinationId } })
      .pipe(map((lignes) => lignes.map(contactDepuisApi)));
  }

  ajouter(
    destinationId: number,
    libelle: string,
    telephone: string,
    categorie: CategorieContact,
  ): Observable<Contact> {
    return this.http
      .post<ContactApi>(this.url, {
        destination_id: destinationId,
        label: libelle,
        phone: telephone,
        category: categorie,
      })
      .pipe(map(contactDepuisApi));
  }

  supprimer(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/${id}`);
  }
}
