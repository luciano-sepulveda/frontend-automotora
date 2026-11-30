package cl.automotora.vehiculos.service;

import cl.automotora.vehiculos.dto.VehiculoRequest;
import cl.automotora.vehiculos.dto.VehiculoResponse;
import cl.automotora.vehiculos.entity.Vehiculo;
import cl.automotora.vehiculos.exception.DuplicatePatenteException;
import cl.automotora.vehiculos.exception.ResourceNotFoundException;
import cl.automotora.vehiculos.repository.VehiculoRepository;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class VehiculoService {
    private final VehiculoRepository repository;

    public VehiculoService(VehiculoRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<VehiculoResponse> findAll() {
        return repository.findAll().stream().map(VehiculoResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public VehiculoResponse findById(Long id) {
        return VehiculoResponse.from(getEntity(id));
    }

    @Transactional
    public VehiculoResponse create(VehiculoRequest request) {
        if (repository.existsByPatente(request.patente())) {
            throw new DuplicatePatenteException(request.patente());
        }
        return VehiculoResponse.from(repository.save(new Vehiculo(
                request.patente(), request.marca(), request.modelo(), request.anio(),
                request.precio(), request.kilometraje(), request.estado()
        )));
    }

    @Transactional
    public VehiculoResponse update(Long id, VehiculoRequest request) {
        Vehiculo vehiculo = getEntity(id);
        if (repository.existsByPatenteAndIdNot(request.patente(), id)) {
            throw new DuplicatePatenteException(request.patente());
        }
        vehiculo.update(request.patente(), request.marca(), request.modelo(), request.anio(),
                request.precio(), request.kilometraje(), request.estado());
        return VehiculoResponse.from(repository.save(vehiculo));
    }

    @Transactional
    public void delete(Long id) {
        repository.delete(getEntity(id));
    }

    private Vehiculo getEntity(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Vehículo " + id + " no encontrado"));
    }
}
