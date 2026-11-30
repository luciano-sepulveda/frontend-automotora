import { CurrencyPipe, DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { EstadoVenta, Venta, VentaRequest } from '../models/venta.model';
import { Vehiculo } from '../models/vehiculo.model';
import { VehiculoService } from '../services/vehiculo.service';
import { VentaService } from '../services/venta.service';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, NgFor, NgIf, ReactiveFormsModule],
  template: `
    <section class="page-heading">
      <div><p class="eyebrow">Operaciones</p><h1>Ventas</h1><p>Registra y consulta las ventas de vehículos.</p></div>
      <button class="button button-primary" type="button" (click)="formOpen = !formOpen">
        {{ formOpen ? 'Cerrar formulario' : '+ Nueva venta' }}
      </button>
    </section>
    <div *ngIf="error" class="alert alert-error" role="alert">{{ error }}</div>
    <section *ngIf="formOpen" class="form-card">
      <div class="form-heading"><h2>Registrar venta</h2></div>
      <form [formGroup]="saleForm" (ngSubmit)="createSale()">
        <div class="form-grid">
          <label>Vehículo<select formControlName="vehiculoId">
            <option [ngValue]="0" disabled>Selecciona un vehículo</option>
            <option *ngFor="let vehicle of vehicles" [ngValue]="vehicle.id">{{ vehicle.patente }} — {{ vehicle.marca }} {{ vehicle.modelo }}</option>
          </select></label>
          <label>RUT del cliente<input formControlName="clienteRut" placeholder="12.345.678-9"></label>
          <label>Nombre del cliente<input formControlName="clienteNombre" placeholder="Nombre completo"></label>
          <label>Monto<input type="number" min="0" formControlName="monto"></label>
          <label>Estado<select formControlName="estado">
            <option *ngFor="let state of states" [value]="state">{{ state }}</option>
          </select></label>
        </div>
        <button class="button button-primary" type="submit" [disabled]="saving || saleForm.invalid || vehicles.length === 0">
          {{ saving ? 'Guardando…' : 'Registrar venta' }}
        </button>
      </form>
    </section>
    <div *ngIf="loading" class="loading" role="status"><span class="spinner"></span> Cargando ventas…</div>
    <div *ngIf="!loading && !error && sales.length === 0" class="empty-state">Todavía no hay ventas registradas.</div>
    <div *ngIf="!loading && sales.length > 0" class="table-wrap">
      <table>
        <thead><tr><th>N.º</th><th>Fecha</th><th>Cliente</th><th>RUT</th><th>Vehículo</th><th>Monto</th><th>Estado</th></tr></thead>
        <tbody><tr *ngFor="let sale of sales">
          <td>#{{ sale.id }}</td><td>{{ sale.fecha | date:'dd/MM/yyyy HH:mm' }}</td>
          <td><strong>{{ sale.clienteNombre }}</strong></td><td>{{ sale.clienteRut }}</td>
          <td>{{ vehicleName(sale.vehiculoId) }}</td><td>{{ sale.monto | currency:'CLP':'symbol-narrow':'1.0-0' }}</td>
          <td><span class="status">{{ sale.estado }}</span></td>
        </tr></tbody>
      </table>
    </div>
  `
})
export class SalesComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly saleService = inject(VentaService);
  private readonly vehicleService = inject(VehiculoService);
  protected readonly states: EstadoVenta[] = ['PENDIENTE', 'COMPLETADA', 'ANULADA'];
  protected readonly saleForm = this.fb.group({
    vehiculoId: [0, [Validators.required, Validators.min(1)]],
    clienteRut: ['', Validators.required],
    clienteNombre: ['', Validators.required],
    monto: [0, [Validators.required, Validators.min(0)]],
    estado: ['PENDIENTE' as EstadoVenta, Validators.required]
  });
  protected sales: Venta[] = [];
  protected vehicles: Vehiculo[] = [];
  protected loading = true;
  protected saving = false;
  protected formOpen = false;
  protected error = '';

  constructor() {
    this.loadData();
  }

  protected vehicleName(id: number): string {
    const vehicle = this.vehicles.find((item) => item.id === id);
    return vehicle ? `${vehicle.marca} ${vehicle.modelo}` : `Vehículo #${id}`;
  }

  protected createSale(): void {
    if (this.saleForm.invalid || this.saving) {
      return;
    }

    const payload: VentaRequest = { ...this.saleForm.getRawValue(), fecha: null };
    this.saving = true;
    this.error = '';
    this.saleService.create(payload).subscribe({
      next: (sale) => {
        this.sales = [sale, ...this.sales];
        this.saleForm.reset({ vehiculoId: 0, clienteRut: '', clienteNombre: '', monto: 0, estado: 'PENDIENTE' });
        this.saving = false;
        this.formOpen = false;
      },
      error: (error: unknown) => {
        this.saving = false;
        this.error = this.getErrorMessage(error, 'No se pudo registrar la venta.');
      }
    });
  }

  private loadData(): void {
    this.loading = true;
    this.error = '';
    this.vehicleService.list().subscribe({
      next: (vehicles) => {
        this.vehicles = vehicles;
      },
      error: (error: unknown) => {
        this.error = this.getErrorMessage(error, 'No se pudieron cargar los vehículos.');
      }
    });
    this.saleService.list().subscribe({
      next: (sales) => {
        this.sales = sales;
        this.loading = false;
      },
      error: (error: unknown) => {
        this.loading = false;
        this.error = this.getErrorMessage(error, 'No se pudieron cargar las ventas.');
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
