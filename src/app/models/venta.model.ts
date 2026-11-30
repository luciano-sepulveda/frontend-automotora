export type EstadoVenta = 'PENDIENTE' | 'COMPLETADA' | 'ANULADA';

export interface Venta {
  id: number;
  vehiculoId: number;
  clienteRut: string;
  clienteNombre: string;
  monto: number;
  estado: EstadoVenta;
  fecha: string;
}

export type VentaRequest = Omit<Venta, 'id' | 'fecha'> & { fecha?: string | null };
