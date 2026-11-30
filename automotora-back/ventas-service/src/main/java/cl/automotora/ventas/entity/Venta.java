package cl.automotora.ventas.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "ventas")
public class Venta {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long vehiculoId;

    @Column(nullable = false, length = 20)
    private String clienteRut;

    @Column(nullable = false, length = 150)
    private String clienteNombre;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal monto;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private EstadoVenta estado;

    @Column(nullable = false)
    private LocalDateTime fecha;

    protected Venta() {
    }

    public Venta(Long vehiculoId, String clienteRut, String clienteNombre, BigDecimal monto,
                 EstadoVenta estado, LocalDateTime fecha) {
        this.vehiculoId = vehiculoId;
        this.clienteRut = clienteRut;
        this.clienteNombre = clienteNombre;
        this.monto = monto;
        this.estado = estado;
        this.fecha = fecha;
    }

    public Long getId() { return id; }
    public Long getVehiculoId() { return vehiculoId; }
    public String getClienteRut() { return clienteRut; }
    public String getClienteNombre() { return clienteNombre; }
    public BigDecimal getMonto() { return monto; }
    public EstadoVenta getEstado() { return estado; }
    public LocalDateTime getFecha() { return fecha; }

    public void update(Long vehiculoId, String clienteRut, String clienteNombre, BigDecimal monto,
                       EstadoVenta estado, LocalDateTime fecha) {
        this.vehiculoId = vehiculoId;
        this.clienteRut = clienteRut;
        this.clienteNombre = clienteNombre;
        this.monto = monto;
        this.estado = estado;
        this.fecha = fecha;
    }
}
