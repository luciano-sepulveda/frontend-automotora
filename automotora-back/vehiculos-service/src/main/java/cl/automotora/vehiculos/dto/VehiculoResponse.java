package cl.automotora.vehiculos.dto;

import cl.automotora.vehiculos.entity.EstadoVehiculo;
import cl.automotora.vehiculos.entity.Vehiculo;
import java.math.BigDecimal;

public record VehiculoResponse(
        Long id,
        String patente,
        String marca,
        String modelo,
        Integer anio,
        BigDecimal precio,
        Integer kilometraje,
        EstadoVehiculo estado
) {
    public static VehiculoResponse from(Vehiculo vehiculo) {
        return new VehiculoResponse(vehiculo.getId(), vehiculo.getPatente(), vehiculo.getMarca(),
                vehiculo.getModelo(), vehiculo.getAnio(), vehiculo.getPrecio(),
                vehiculo.getKilometraje(), vehiculo.getEstado());
    }
}
