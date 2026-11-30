package cl.automotora.bff.controller;

import cl.automotora.bff.service.BackendProxy;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestMethod;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class ProxyController {
    private final BackendProxy backendProxy;

    public ProxyController(BackendProxy backendProxy) {
        this.backendProxy = backendProxy;
    }

    @RequestMapping(
            path = {"/api/vehiculos", "/api/vehiculos/**", "/api/ventas", "/api/ventas/**"},
            method = {RequestMethod.GET, RequestMethod.POST, RequestMethod.PUT, RequestMethod.DELETE}
    )
    public ResponseEntity<byte[]> proxy(
            HttpServletRequest request,
            @RequestBody(required = false) byte[] body
    ) throws java.io.IOException {
        return backendProxy.forward(request, body);
    }
}
