import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Venta, VentaRequest } from '../models/venta.model';

@Injectable({ providedIn: 'root' })
export class VentaService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/ventas`;

  list(): Observable<Venta[]> {
    return this.http.get<Venta[]>(this.endpoint);
  }

  create(sale: VentaRequest): Observable<Venta> {
    return this.http.post<Venta>(this.endpoint, sale);
  }
}
