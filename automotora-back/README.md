# automotora-back

Backend Java 17 / Spring Boot 3.3 con tres aplicaciones Maven independientes:

- `bff-service` (8080): único punto de entrada público; enruta los recursos de vehículos y ventas y reenvía `Authorization`.
- `vehiculos-service` (8081): CRUD de vehículos; patente única.
- `ventas-service` (8082): CRUD de ventas. Si `fecha` no se envía al crear o actualizar, se asigna la fecha/hora actual. Los estados de venta permitidos son `PENDIENTE`, `COMPLETADA` y `ANULADA`.

Los servicios de dominio pueden compilarse y ejecutarse por separado desde sus directorios o en conjunto desde la raíz. La arquitectura no acopla los módulos de dominio entre sí: la integración entre mensajería y nuevos módulos se podrá añadir como módulos Maven sin modificar la lógica existente.

## Compilar y probar

Desde `automotora-back`:

```shell
mvn clean package -DskipTests
mvn test
```

Los tests usan H2 y no requieren conexión a AWS ni MySQL.

## Ejecutar

Defina las variables antes de iniciar cualquier servicio:

| Variable | Descripción |
|---|---|
| `COGNITO_ISSUER` | Issuer del User Pool, por ejemplo `https://cognito-idp.us-east-1.amazonaws.com/us-east-1_XXXXXXXXX` |
| `COGNITO_CLIENT_ID` | App client ID del User Pool |
| `DB_URL` | JDBC URL de AWS RDS, por ejemplo `jdbc:mysql://<host>:3306/automotora` |
| `DB_USER` | Usuario de AWS RDS |
| `DB_PASS` | Contraseña de AWS RDS |
| `CORS_ALLOWED_ORIGINS` | Orígenes CORS separados por coma; por defecto permite `http://localhost:4200` y `https://rwfonmvq3d.execute-api.us-east-1.amazonaws.com` |
| `VEHICULOS_SERVICE_URL` | URL interna de vehículos; por defecto `http://localhost:8081` |
| `VENTAS_SERVICE_URL` | URL interna de ventas; por defecto `http://localhost:8082` |

`DB_URL`, `DB_USER` y `DB_PASS` solo son necesarios para los servicios de dominio. El BFF es stateless y no abre una conexión a la base de datos. No incluya credenciales en archivos versionados; use variables de entorno o el gestor de secretos de AWS.

El endpoint público informado es `https://rwfonmvq3d.execute-api.us-east-1.amazonaws.com/api`; la URL anterior al primer path (`https://rwfonmvq3d.execute-api.us-east-1.amazonaws.com`) es el origen que se configura en CORS.

Los endpoints CRUD están bajo `/api/vehiculos` y `/api/ventas`. Las lecturas requieren un JWT válido; las operaciones `POST`, `PUT` y `DELETE` requieren el grupo `ADMIN` de Cognito. La salud de cada servicio está disponible en `/actuator/health`.
