import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Vehiculo, VehiculoRequest } from '../models/vehiculo.model';

@Injectable({ providedIn: 'root' })
export class VehiculoService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiUrl}/vehiculos`;

  list(): Observable<Vehiculo[]> {
    return this.http.get<Vehiculo[]>(this.endpoint);
  }

  create(vehicle: VehiculoRequest): Observable<Vehiculo> {
    return this.http.post<Vehiculo>(this.endpoint, vehicle);
  }

  update(id: number, vehicle: VehiculoRequest): Observable<Vehiculo> {
    return this.http.put<Vehiculo>(`${this.endpoint}/${id}`, vehicle);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.endpoint}/${id}`);
  }
}
