# RegistroRequerimientos

Formulario web de PQRS de PROGEN. Se publica en Azure Static Web Apps: el sitio
estático está en la raíz y el backend (Azure Functions, Node 20) en `api/`.

El backend es el único que habla con la API de PROGEN Conecta
(`/api/v1/externo/pqrs`); el navegador solo llama a `/api/pqrs/...`.

| Ruta del backend | Uso |
|---|---|
| `GET /api/pqrs/catalogo` | Listas del formulario y límites de adjuntos (caché de 10 min con respaldo) |
| `POST /api/pqrs` | Radica la PQRS (idempotente por `codigoApp`) |
| `POST /api/pqrs/{numero}/adjuntos` | Sube un adjunto (pedir enlace, PUT a S3 y confirmar) |

## Configuración

Variables de entorno del backend (en Azure: Static Web App → *Environment
variables*). **Nunca** las guardes en el repositorio:

- `PROGEN_API_URL`: URL base de PROGEN Conecta (sin `/api/v1/...`).
- `PROGEN_PQRS_TOKEN`: token de integración.
- `PQRS_CATALOGO_CACHE_MINUTOS` (opcional): minutos de caché del catálogo.
  Por defecto 10; en local conviene `0` para ver al instante los cambios de las listas.

Prueba primero con la URL y el token del ambiente de pruebas; cambia a los de
producción solo cuando todo funcione.

## Desarrollo local

```sh
cp api/local.settings.example.json api/local.settings.json   # y llena los valores de pruebas
cd api && npm install && cd ..
npx @azure/static-web-apps-cli start . --api-location api
```
