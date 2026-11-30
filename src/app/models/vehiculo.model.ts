export type EstadoVehiculo = 'DISPONIBLE' | 'RESERVADO' | 'VENDIDO';

export interface Vehiculo {
  id: number;
  patente: string;
  marca: string;
  modelo: string;
  anio: number;
  precio: number;
  kilometraje: number;
  estado: EstadoVehiculo;
}

export type VehiculoRequest = Omit<Vehiculo, 'id'>;
