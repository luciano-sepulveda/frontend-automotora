package cl.automotora.ventas.service;

import cl.automotora.ventas.dto.VentaRequest;
import cl.automotora.ventas.dto.VentaResponse;
import cl.automotora.ventas.entity.Venta;
import cl.automotora.ventas.exception.ResourceNotFoundException;
import cl.automotora.ventas.repository.VentaRepository;
import java.time.LocalDateTime;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VentaService {
    private final VentaRepository repository;

    public VentaService(VentaRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<VentaResponse> findAll() {
        return repository.findAll().stream().map(VentaResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public VentaResponse findById(Long id) {
        return VentaResponse.from(getEntity(id));
    }

    @Transactional
    public VentaResponse create(VentaRequest request) {
        Venta venta = new Venta(request.vehiculoId(), request.clienteRut(), request.clienteNombre(),
                request.monto(), request.estado(), resolveDate(request.fecha()));
        return VentaResponse.from(repository.save(venta));
    }

    @Transactional
    public VentaResponse update(Long id, VentaRequest request) {
        Venta venta = getEntity(id);
        venta.update(request.vehiculoId(), request.clienteRut(), request.clienteNombre(),
                request.monto(), request.estado(), resolveDate(request.fecha()));
        return VentaResponse.from(repository.save(venta));
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(getEntity(id));
    }

    private Venta getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Venta " + id + " no encontrada"));
    }

    private static LocalDateTime resolveDate(LocalDateTime fecha) {
        return fecha == null ? LocalDateTime.now() : fecha;
    }
}
