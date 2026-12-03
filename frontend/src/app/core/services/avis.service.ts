import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Avis, AvisApi, avisDepuisApi } from '../models/avis.model';

@Injectable({ providedIn: 'root' })
export class AvisService {
  private readonly http = inject(HttpClient);
  private readonly url = `${API_URL}/avis`;

  lister(destinationId: number): Observable<Avis[]> {
    return this.http
      .get<AvisApi[]>(this.url, { params: { destination_id: destinationId } })
      .pipe(map((lignes) => lignes.map(avisDepuisApi)));
  }

  ajouter(destinationId: number, contenu: string, note: number): Observable<Avis> {
    return this.http
      .post<AvisApi>(this.url, { destination_id: destinationId, content: contenu, rating: note })
      .pipe(map(avisDepuisApi));
  }

  supprimer(id: number): Observable<unknown> {
    return this.http.delete(`${this.url}/${id}`);
  }
}
