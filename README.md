# automotora-front

Frontend de gestión de vehículos y ventas construido con Angular 20, componentes standalone, rutas lazy y autenticación AWS Cognito mediante `angular-auth-oidc-client`.

## Requisitos

- Node.js 20.11 o superior y npm.
- El BFF y los servicios backend configurados y disponibles.
- Un User Pool de Cognito con un cliente de aplicación habilitado para Authorization Code + PKCE, y un dominio de Cognito.

## Configuración

Edita `src/environments/environment.ts`:

```ts
cognito: {
  poolId: '<POOL_ID>',
  clientId: '<CLIENT_ID>',
  domain: '<DOMAIN>'
},
apiUrl: 'https://rwfonmvq3d.execute-api.us-east-1.amazonaws.com/api'
```

`domain` es el prefijo del dominio hospedado de Cognito, sin `https://` ni `.auth.us-east-1.amazoncognito.com`. Registra `http://localhost:4200/` como URL de callback y de cierre de sesión en el cliente de Cognito. Para otro entorno, configura la URL de API y los valores del User Pool en el environment correspondiente.

## Ejecutar

```bash
npm install
npm start
```

Abre `http://localhost:4200`. Para compilar:

```bash
npm run build
```

Las rutas de vehículos, ventas y perfil requieren una sesión. El formulario de creación/edición de vehículos solo se muestra a usuarios del grupo Cognito `admin`; las operaciones de creación de ventas están disponibles para usuarios autenticados.
