package cl.automotora.vehiculos.dto;

import cl.automotora.vehiculos.entity.EstadoVehiculo;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public record VehiculoRequest(
        @NotBlank @Size(max = 16) String patente,
        @NotBlank @Size(max = 100) String marca,
        @NotBlank @Size(max = 100) String modelo,
        @NotNull @Min(1886) Integer anio,
        @NotNull @DecimalMin("0.0") BigDecimal precio,
        @NotNull @Min(0) Integer kilometraje,
        @NotNull EstadoVehiculo estado
) {
}
