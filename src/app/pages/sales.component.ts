import { CurrencyPipe, DatePipe, NgFor, NgIf } from '@angular/common';
import { Component, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { timer } from 'rxjs';
import { EstadoVenta, Venta, VentaRequest } from '../models/venta.model';
import { Vehiculo } from '../models/vehiculo.model';
import { AuthService } from '../services/auth.service';
import { VehiculoService } from '../services/vehiculo.service';
import { VentaService } from '../services/venta.service';

@Component({
  standalone: true,
  imports: [CurrencyPipe, DatePipe, NgFor, NgIf, ReactiveFormsModule],
  template: `
    <section class="page-heading">
      <div><p class="eyebrow">Operaciones</p><h1>Ventas</h1><p>Registra y consulta las ventas de vehículos.</p></div>
      <button class="button button-primary" type="button" [disabled]="saving" (click)="formOpen = !formOpen">
        {{ formOpen ? 'Cerrar formulario' : '+ Nueva venta' }}
      </button>
    </section>
    <div *ngIf="error" class="alert alert-error" role="alert">{{ error }}</div>
    <div *ngIf="loadingVehicles" class="loading" role="status"><span class="spinner"></span> Actualizando disponibilidad de vehículos…</div>
    <section *ngIf="formOpen" class="form-card">
      <div class="form-heading"><h2>Registrar venta</h2></div>
      <form [formGroup]="saleForm" (ngSubmit)="createSale()">
        <div class="form-grid">
          <label>Vehículo<select formControlName="vehiculoId">
            <option [ngValue]="0" disabled>{{ loadingVehicles ? 'Cargando vehículos…' : 'Selecciona un vehículo' }}</option>
            <option *ngFor="let vehicle of availableVehicles" [ngValue]="vehicle.id">{{ vehicle.patente }} — {{ vehicle.marca }} {{ vehicle.modelo }}</option>
          </select></label>
          <label>RUT del cliente<input formControlName="clienteRut" placeholder="12.345.678-9"></label>
          <label>Nombre del cliente<input formControlName="clienteNombre" placeholder="Nombre completo"></label>
          <label>Monto<input type="number" min="0" formControlName="monto"></label>
          <label>Estado<select formControlName="estado">
            <option *ngFor="let state of states" [value]="state">{{ state }}</option>
          </select></label>
        </div>
        <p *ngIf="!loadingVehicles && availableVehicles.length === 0" class="muted" role="status">No hay vehículos disponibles para vender.</p>
        <button class="button button-primary" type="submit" [disabled]="saving || loadingVehicles || saleForm.invalid || availableVehicles.length === 0">
          {{ saving ? 'Guardando…' : 'Registrar venta' }}
        </button>
      </form>
    </section>
    <div *ngIf="loading" class="loading" role="status"><span class="spinner"></span> Cargando ventas…</div>
    <div *ngIf="!loading && !error && sales.length === 0" class="empty-state">Todavía no hay ventas registradas.</div>
    <div *ngIf="!loading && sales.length > 0" class="table-wrap">
      <table>
        <thead><tr><th>N.º</th><th>Fecha</th><th>Cliente</th><th>RUT</th><th>Vehículo</th><th>Monto</th><th>Estado</th><th *ngIf="isAdmin">Acciones</th></tr></thead>
        <tbody><tr *ngFor="let sale of sales">
          <td>#{{ sale.id }}</td><td>{{ sale.fecha | date:'dd/MM/yyyy HH:mm' }}</td>
          <td><strong>{{ sale.clienteNombre }}</strong></td><td>{{ sale.clienteRut }}</td>
          <td>{{ vehicleName(sale.vehiculoId) }}</td><td>{{ sale.monto | currency:'CLP':'symbol-narrow':'1.0-0' }}</td>
          <td>
            <ng-container *ngIf="editingSaleId === sale.id; else showSaleStatus">
              <select [value]="editedSaleState" (change)="setEditedSaleState($event)" [disabled]="updatingSaleId !== null">
                <option *ngFor="let state of states" [value]="state">{{ state }}</option>
              </select>
            </ng-container>
            <ng-template #showSaleStatus><span class="status">{{ sale.estado }}</span></ng-template>
          </td>
          <td *ngIf="isAdmin">
            <ng-container *ngIf="editingSaleId === sale.id; else saleActions">
              <button class="text-button" type="button" [disabled]="updatingSaleId !== null || deletingSaleId !== null" (click)="updateSaleStatus(sale)">
                {{ updatingSaleId === sale.id ? 'Guardando…' : 'Guardar' }}
              </button>
              <button class="text-button" type="button" [disabled]="updatingSaleId !== null || deletingSaleId !== null" (click)="cancelEditStatus()">Cancelar</button>
            </ng-container>
            <ng-template #saleActions>
              <button class="text-button" type="button" [disabled]="updatingSaleId !== null || deletingSaleId !== null" (click)="startEditStatus(sale)">Editar estado</button>
              <button class="text-button text-button-danger" type="button" [disabled]="updatingSaleId !== null || deletingSaleId !== null" (click)="deleteSale(sale)">
                {{ deletingSaleId === sale.id ? 'Eliminando…' : 'Eliminar' }}
              </button>
            </ng-template>
          </td>
        </tr></tbody>
      </table>
    </div>
  `
})
export class SalesComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly saleService = inject(VentaService);
  private readonly vehicleService = inject(VehiculoService);
  private readonly auth = inject(AuthService);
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
  protected isAdmin = false;
  protected loading = true;
  protected loadingVehicles = true;
  protected saving = false;
  protected formOpen = false;
  protected error = '';
  protected editingSaleId: number | null = null;
  protected editedSaleState: EstadoVenta = 'PENDIENTE';
  protected updatingSaleId: number | null = null;
  protected deletingSaleId: number | null = null;

  constructor() {
    this.auth.hasAnyRole(['admin']).subscribe((isAdmin) => this.isAdmin = isAdmin);
    this.loadData();
  }

  get availableVehicles(): Vehiculo[] {
    return this.vehicles.filter((vehicle) => vehicle.estado === 'DISPONIBLE');
  }

  protected vehicleName(id: number): string {
    const vehicle = this.vehicles.find((item) => item.id === id);
    return vehicle ? `${vehicle.marca} ${vehicle.modelo}` : `Vehículo #${id}`;
  }

  protected createSale(): void {
    if (this.saleForm.invalid || this.saving) {
      return;
    }

    const payload: VentaRequest = this.saleForm.getRawValue();
    this.saving = true;
    this.error = '';
    this.saleService.create(payload).subscribe({
      next: (sale) => {
        this.sales = [sale, ...this.sales];
        this.saleForm.reset({ vehiculoId: 0, clienteRut: '', clienteNombre: '', monto: 0, estado: 'PENDIENTE' });
        this.saving = false;
        this.formOpen = false;
        this.loadingVehicles = true;
        timer(2000).subscribe(() => this.loadVehicles());
      },
      error: (error: unknown) => {
        this.saving = false;
        this.error = this.getErrorMessage(error, 'No se pudo registrar la venta.');
      }
    });
  }

  protected startEditStatus(sale: Venta): void {
    if (!this.isAdmin || this.updatingSaleId !== null || this.deletingSaleId !== null) {
      return;
    }

    this.editingSaleId = sale.id;
    this.editedSaleState = sale.estado;
  }

  protected setEditedSaleState(event: Event): void {
    const value = (event.target as HTMLSelectElement).value;
    this.editedSaleState = this.states.find((state) => state === value) ?? this.editedSaleState;
  }

  protected cancelEditStatus(): void {
    if (this.updatingSaleId === null && this.deletingSaleId === null) {
      this.editingSaleId = null;
    }
  }

  protected updateSaleStatus(sale: Venta): void {
    if (!this.isAdmin || this.editingSaleId !== sale.id ||
        this.updatingSaleId !== null || this.deletingSaleId !== null) {
      return;
    }

    const payload: VentaRequest = {
      vehiculoId: sale.vehiculoId,
      clienteRut: sale.clienteRut,
      clienteNombre: sale.clienteNombre,
      monto: sale.monto,
      estado: this.editedSaleState
    };
    this.error = '';
    this.updatingSaleId = sale.id;
    this.saleService.update(sale.id, payload).subscribe({
      next: (updatedSale) => {
        this.sales = this.sales.map((item) => item.id === sale.id ? updatedSale : item);
        this.updatingSaleId = null;
        this.editingSaleId = null;
      },
      error: (error: unknown) => {
        this.updatingSaleId = null;
        this.error = this.getErrorMessage(error, `No se pudo actualizar el estado de la venta #${sale.id}.`);
      }
    });
  }

  protected deleteSale(sale: Venta): void {
    if (!this.isAdmin || this.updatingSaleId !== null || this.deletingSaleId !== null ||
        !window.confirm(`¿Eliminar la venta #${sale.id}? Esta acción no se puede deshacer.`)) {
      return;
    }

    this.error = '';
    this.deletingSaleId = sale.id;
    this.saleService.delete(sale.id).subscribe({
      next: () => {
        this.sales = this.sales.filter((item) => item.id !== sale.id);
        this.deletingSaleId = null;
        if (this.editingSaleId === sale.id) {
          this.editingSaleId = null;
        }
      },
      error: (error: unknown) => {
        this.deletingSaleId = null;
        this.error = this.getErrorMessage(error, `No se pudo eliminar la venta #${sale.id}.`);
      }
    });
  }

  private loadData(): void {
    this.loading = true;
    this.error = '';
    this.loadVehicles();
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

  private loadVehicles(): void {
    this.loadingVehicles = true;
    this.vehicleService.list().subscribe({
      next: (vehicles) => {
        this.vehicles = vehicles;
        this.loadingVehicles = false;
      },
      error: (error: unknown) => {
        this.vehicles = [];
        this.loadingVehicles = false;
        this.error = this.getErrorMessage(error, 'No se pudieron cargar los vehículos.');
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
