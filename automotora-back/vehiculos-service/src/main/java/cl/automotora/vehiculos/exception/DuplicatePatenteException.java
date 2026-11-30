package cl.automotora.vehiculos.exception;

public class DuplicatePatenteException extends RuntimeException {
    public DuplicatePatenteException(String patente) {
        super("Ya existe un vehículo con patente " + patente);
    }
}
