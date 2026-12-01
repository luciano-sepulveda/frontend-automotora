import { CurrencyPipe, DecimalPipe, NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EstadoVehiculo, Vehiculo, VehiculoRequest } from '../models/vehiculo.model';
import { AuthService } from '../services/auth.service';
import { VehiculoService } from '../services/vehiculo.service';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DecimalPipe, NgFor, NgIf, ReactiveFormsModule],
  template: `
    <section class="page-heading">
      <div><p class="eyebrow">Catálogo</p><h1>Vehículos</h1><p>Revisa el inventario actual de la automotora.</p></div>
      <button *ngIf="isAdmin" class="button button-primary" type="button" (click)="startCreate()">+ Nuevo vehículo</button>
    </section>

    <div *ngIf="error" class="alert alert-error" role="alert">{{ error }}</div>
    <section *ngIf="isAdmin && formOpen" class="form-card">
      <div class="form-heading"><h2>{{ editingId === null ? 'Agregar vehículo' : 'Editar vehículo' }}</h2>
        <button class="text-button" type="button" [disabled]="saving" (click)="closeForm()">Cancelar</button>
      </div>
      <form [formGroup]="vehicleForm" (ngSubmit)="saveVehicle()">
        <div class="form-grid">
          <label>Patente<input formControlName="patente" placeholder="ABCD12"></label>
          <label>Marca<input formControlName="marca" placeholder="Toyota"></label>
          <label>Modelo<input formControlName="modelo" placeholder="Corolla"></label>
          <label>Año<input type="number" formControlName="anio"></label>
          <label>Precio<input type="number" min="0" formControlName="precio"></label>
          <label>Kilometraje<input type="number" min="0" formControlName="kilometraje"></label>
          <label>Estado<select formControlName="estado">
            <option *ngFor="let state of states" [value]="state">{{ state }}</option>
          </select></label>
        </div>
        <button class="button button-primary" type="submit" [disabled]="saving || vehicleForm.invalid">
          {{ saving ? 'Guardando…' : (editingId === null ? 'Crear vehículo' : 'Guardar cambios') }}
        </button>
      </form>
    </section>

    <section class="toolbar">
      <label class="search-field">Filtrar vehículos
        <input type="search" [value]="filter" (input)="filter = $any($event.target).value" placeholder="Patente, marca o modelo">
      </label>
      <label class="state-filter">Estado
        <select [value]="stateFilter" (change)="setStateFilter($event)">
          <option value="">Todos</option>
          <option *ngFor="let state of states" [value]="state">{{ state }}</option>
        </select>
      </label>
      <span class="result-count">{{ filteredVehicles.length }} resultados</span>
    </section>

    <div *ngIf="loading" class="loading" role="status"><span class="spinner"></span> Cargando vehículos…</div>
    <div *ngIf="!loading && !error && filteredVehicles.length === 0" class="empty-state">No hay vehículos que coincidan con el filtro.</div>
    <div *ngIf="!loading && filteredVehicles.length > 0" class="table-wrap">
      <table>
        <thead><tr><th>Vehículo</th><th>Patente</th><th>Año</th><th>Kilometraje</th><th>Precio</th><th>Estado</th><th *ngIf="isAdmin">Acciones</th></tr></thead>
        <tbody>
          <tr *ngFor="let vehicle of filteredVehicles">
            <td><strong>{{ vehicle.marca }} {{ vehicle.modelo }}</strong></td>
            <td>{{ vehicle.patente }}</td><td>{{ vehicle.anio }}</td><td>{{ vehicle.kilometraje | number }} km</td>
            <td>{{ vehicle.precio | currency:'CLP':'symbol-narrow':'1.0-0' }}</td>
            <td><span class="status">{{ vehicle.estado }}</span></td>
            <td *ngIf="isAdmin">
              <button class="text-button" type="button" [disabled]="saving || deletingId !== null" (click)="startEdit(vehicle)">Editar</button>
              <button class="text-button text-button-danger" type="button" [disabled]="saving || deletingId !== null" (click)="deleteVehicle(vehicle)">
                {{ deletingId === vehicle.id ? 'Eliminando…' : 'Eliminar' }}
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  `
})
export class VehiclesComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly service = inject(VehiculoService);
  private readonly auth = inject(AuthService);
  protected readonly states: EstadoVehiculo[] = ['DISPONIBLE', 'RESERVADO', 'VENDIDO'];
  protected isAdmin = false;
  protected readonly vehicleForm = this.fb.group({
    patente: ['', Validators.required],
    marca: ['', Validators.required],
    modelo: ['', Validators.required],
    anio: [new Date().getFullYear(), [Validators.required, Validators.min(1886)]],
    precio: [0, [Validators.required, Validators.min(0)]],
    kilometraje: [0, [Validators.required, Validators.min(0)]],
    estado: ['DISPONIBLE' as EstadoVehiculo, Validators.required]
  });
  protected vehicles: Vehiculo[] = [];
  protected filter = '';
  protected stateFilter: EstadoVehiculo | '' = '';
  protected loading = true;
  protected saving = false;
  protected deletingId: number | null = null;
  protected error = '';
  protected formOpen = false;
  protected editingId: number | null = null;

  constructor() {
    this.auth.hasAnyRole(['admin']).subscribe((isAdmin) => this.isAdmin = isAdmin);
    this.loadVehicles();
  }

  get filteredVehicles(): Vehiculo[] {
    const term = this.filter.trim().toLocaleLowerCase();
    return this.vehicles.filter((vehicle) =>
      `${vehicle.patente} ${vehicle.marca} ${vehicle.modelo}`.toLocaleLowerCase().includes(term) &&
      (!this.stateFilter || vehicle.estado === this.stateFilter)
    );
  }

  protected setStateFilter(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.stateFilter = this.states.find((state) => state === value) ?? '';
  }

  protected startCreate(): void {
    this.editingId = null;
    this.vehicleForm.reset({ patente: '', marca: '', modelo: '', anio: new Date().getFullYear(), precio: 0, kilometraje: 0, estado: 'DISPONIBLE' });
    this.error = '';
    this.formOpen = true;
  }

  protected startEdit(vehicle: Vehiculo): void {
    this.editingId = vehicle.id;
    this.vehicleForm.reset({
      patente: vehicle.patente,
      marca: vehicle.marca,
      modelo: vehicle.modelo,
      anio: vehicle.anio,
      precio: vehicle.precio,
      kilometraje: vehicle.kilometraje,
      estado: vehicle.estado
    });
    this.error = '';
    this.formOpen = true;
  }

  protected closeForm(): void {
    this.formOpen = false;
    this.editingId = null;
  }

  protected saveVehicle(): void {
    if (!this.isAdmin || this.vehicleForm.invalid || this.saving || this.deletingId !== null) {
      return;
    }

    const payload: VehiculoRequest = this.vehicleForm.getRawValue();
    this.saving = true;
    this.error = '';
    const request = this.editingId === null
      ? this.service.create(payload)
      : this.service.update(this.editingId, payload);

    request.subscribe({
      next: () => {
        this.saving = false;
        this.closeForm();
        this.loadVehicles();
      },
      error: (error: unknown) => {
        this.saving = false;
        this.error = this.getErrorMessage(error, 'No se pudo guardar el vehículo.');
      }
    });
  }

  protected deleteVehicle(vehicle: Vehiculo): void {
    if (!this.isAdmin || this.saving || this.deletingId !== null ||
        !window.confirm(`¿Eliminar el vehículo ${vehicle.patente}? Esta acción no se puede deshacer.`)) {
      return;
    }

    this.error = '';
    this.deletingId = vehicle.id;
    this.service.delete(vehicle.id).subscribe({
      next: () => {
        this.vehicles = this.vehicles.filter((item) => item.id !== vehicle.id);
        this.deletingId = null;
      },
      error: (error: unknown) => {
        this.deletingId = null;
        this.error = this.getErrorMessage(error, `No se pudo eliminar el vehículo ${vehicle.patente}.`);
      }
    });
  }

  private loadVehicles(): void {
    this.loading = true;
    this.error = '';
    this.service.list().subscribe({
      next: (vehicles) => {
        this.vehicles = vehicles;
        this.loading = false;
      },
      error: (error: unknown) => {
        this.loading = false;
        this.error = this.getErrorMessage(error, 'No se pudo cargar el inventario.');
      }
    });
  }

  private getErrorMessage(error: unknown, fallback: string): string {
    if (typeof error === 'object' && error !== null && 'error' in error) {
      const body = error.error;
      if (typeof body === 'object' && body !== null && 'message' in body && typeof body.message === 'string') {
        return body.message;
      }
    }
    return fallback;
  }
}
