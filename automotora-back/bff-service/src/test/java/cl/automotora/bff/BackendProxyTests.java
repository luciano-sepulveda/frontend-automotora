package cl.automotora.bff;

import cl.automotora.bff.service.BackendProxy;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.test.web.client.MockRestServiceServer;
import org.springframework.web.client.RestClient;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.header;
import static org.springframework.test.web.client.match.MockRestRequestMatchers.requestTo;
import static org.springframework.test.web.client.response.MockRestResponseCreators.withSuccess;

class BackendProxyTests {
    @Test
    void forwardsAuthorizationAndQueryToVehicleService() throws Exception {
        RestClient.Builder builder = RestClient.builder();
        MockRestServiceServer server = MockRestServiceServer.bindTo(builder).build();
        BackendProxy proxy = new BackendProxy(builder, "http://vehiculos", "http://ventas");
        MockHttpServletRequest request = new MockHttpServletRequest("GET", "/api/vehiculos");
        request.setQueryString("estado=DISPONIBLE");
        request.addHeader("Authorization", "Bearer test-token");

        server.expect(requestTo("http://vehiculos/api/vehiculos?estado=DISPONIBLE"))
                .andExpect(header("Authorization", "Bearer test-token"))
                .andRespond(withSuccess("[]", MediaType.APPLICATION_JSON));

        ResponseEntity<byte[]> response = proxy.forward(request, null);

        assertEquals(200, response.getStatusCode().value());
        assertEquals("[]", new String(response.getBody(), java.nio.charset.StandardCharsets.UTF_8));
        server.verify();
    }
}
