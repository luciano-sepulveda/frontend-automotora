package cl.automotora.ventas.dto;

import cl.automotora.ventas.entity.EstadoVenta;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record VentaRequest(
        @NotNull Long vehiculoId,
        @NotBlank @Size(max = 20) String clienteRut,
        @NotBlank @Size(max = 150) String clienteNombre,
        @NotNull @DecimalMin("0.0") BigDecimal monto,
        @NotNull EstadoVenta estado,
        LocalDateTime fecha
) {
}
