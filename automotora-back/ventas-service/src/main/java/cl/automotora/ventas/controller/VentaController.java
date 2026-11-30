package cl.automotora.ventas.controller;

import cl.automotora.ventas.dto.VentaRequest;
import cl.automotora.ventas.dto.VentaResponse;
import cl.automotora.ventas.service.VentaService;
import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ventas")
public class VentaController {
    private final VentaService service;

    public VentaController(VentaService service) {
        this.service = service;
    }

    @GetMapping
    public List<VentaResponse> findAll() {
        return service.findAll();
    }

    @GetMapping("/{id}")
    public VentaResponse findById(@PathVariable Long id) {
        return service.findById(id);
    }

    @PostMapping
    public ResponseEntity<VentaResponse> create(@Valid @RequestBody VentaRequest request) {
        VentaResponse created = service.create(request);
        return ResponseEntity.created(URI.create("/api/ventas/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    public VentaResponse update(@PathVariable Long id, @Valid @RequestBody VentaRequest request) {
        return service.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.noContent().build();
    }
}
