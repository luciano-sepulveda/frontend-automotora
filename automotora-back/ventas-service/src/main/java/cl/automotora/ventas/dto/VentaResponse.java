package cl.automotora.ventas.dto;

import cl.automotora.ventas.entity.EstadoVenta;
import cl.automotora.ventas.entity.Venta;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public record VentaResponse(
        Long id,
        Long vehiculoId,
        String clienteRut,
        String clienteNombre,
        BigDecimal monto,
        EstadoVenta estado,
        LocalDateTime fecha
) {
    public static VentaResponse from(Venta venta) {
        return new VentaResponse(venta.getId(), venta.getVehiculoId(), venta.getClienteRut(),
                venta.getClienteNombre(), venta.getMonto(), venta.getEstado(), venta.getFecha());
    }
}
