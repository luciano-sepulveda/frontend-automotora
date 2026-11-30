package cl.automotora.bff.service;

import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.net.URI;
import java.util.Enumeration;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

@Service
public class BackendProxy {
    private static final Set<String> RESPONSE_HEADERS_TO_SKIP =
            Set.of("connection", "transfer-encoding", "content-length", "keep-alive", "upgrade");

    private final RestClient restClient;
    private final String vehiculosServiceUrl;
    private final String ventasServiceUrl;

    public BackendProxy(
            RestClient.Builder restClientBuilder,
            @Value("${services.vehiculos.url}") String vehiculosServiceUrl,
            @Value("${services.ventas.url}") String ventasServiceUrl
    ) {
        this.restClient = restClientBuilder.build();
        this.vehiculosServiceUrl = trimTrailingSlash(vehiculosServiceUrl);
        this.ventasServiceUrl = trimTrailingSlash(ventasServiceUrl);
    }

    public ResponseEntity<byte[]> forward(HttpServletRequest request, byte[] body) throws IOException {
        String path = request.getRequestURI();
        String serviceUrl = path.startsWith("/api/vehiculos")
                ? vehiculosServiceUrl
                : ventasServiceUrl;
        String query = request.getQueryString();
        URI target = URI.create(serviceUrl + path + (query == null ? "" : "?" + query));
        HttpMethod method = HttpMethod.valueOf(request.getMethod());

        RestClient.RequestBodySpec outboundRequest = restClient.method(method)
                .uri(target)
                .headers(headers -> copyRequestHeaders(request, headers));
        if (body != null && body.length > 0) {
            outboundRequest.body(body);
        }
        return outboundRequest.exchange((ignoredRequest, upstreamResponse) -> {
                    HttpHeaders responseHeaders = new HttpHeaders();
                    upstreamResponse.getHeaders().forEach((name, values) -> {
                        if (!RESPONSE_HEADERS_TO_SKIP.contains(name.toLowerCase())) {
                            responseHeaders.put(name, values);
                        }
                    });
                    return ResponseEntity.status(upstreamResponse.getStatusCode())
                            .headers(responseHeaders)
                            .body(upstreamResponse.getBody().readAllBytes());
                });
    }

    private static void copyRequestHeaders(HttpServletRequest request, HttpHeaders headers) {
        copyHeader(request, headers, HttpHeaders.AUTHORIZATION);
        copyHeader(request, headers, HttpHeaders.CONTENT_TYPE);
        copyHeader(request, headers, HttpHeaders.ACCEPT);
    }

    private static void copyHeader(HttpServletRequest request, HttpHeaders headers, String name) {
        Enumeration<String> values = request.getHeaders(name);
        while (values.hasMoreElements()) {
            headers.add(name, values.nextElement());
        }
    }

    private static String trimTrailingSlash(String value) {
        return value.endsWith("/") ? value.substring(0, value.length() - 1) : value;
    }
}
