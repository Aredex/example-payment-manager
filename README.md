# MS-CHIPER-COMMONS-API

API de servicios comunes para Chiper, incluyendo carga de imágenes y almacenamiento en Google Cloud Storage.

## Tecnologías Utilizadas

- NestJS : Framework para construir aplicaciones del lado del servidor eficientes y escalables en Node.js.
- TypeORM : ORM para TypeScript y JavaScript que puede ejecutarse en NodeJS.
- MySQL : Sistema de gestión de bases de datos relacional.
- Fastify : Framework web rápido y de bajo overhead para Node.js.
- Google Cloud Storage : Servicio de almacenamiento de objetos de Google Cloud.
- Sharp : Biblioteca de procesamiento de imágenes de alto rendimiento para Node.js.
- Swagger : Herramienta para documentar APIs RESTful.
- Jest : Framework de pruebas para JavaScript.
- Supertest : Biblioteca para pruebas de HTTP.
- Husky : Herramienta para ejecutar scripts en git hooks.
- ESLint : Herramienta de análisis estático para identificar patrones problemáticos.
- Prettier : Formateador de código.
- Commitlint : Herramienta para asegurar que los mensajes de commit sigan un formato convencional.

## Prerrequisitos

- Node.js (versión recomendada: 18.x o superior)
- PNPM (versión recomendada: 8.x o superior)
- MySQL (versión 8.x)
- Cuenta de Google Cloud con acceso a Google Cloud Storage

## Instalación

```
# Instalar dependencias
pnpm install
```

## Configuración

Crea un archivo .env en la raíz del proyecto con las siguientes variables:

### Variables de entorno generales

```
# Entorno
NODE_ENV=development

# Aplicación
PORT=3000
BASE_URL=http://localhost:3000
```

### Variables para la base de datos Chiper

```
# Configuración de la base de datos Chiper
DATABASE_LOG=no
DATABASE_CLIENT=mysql
DATABASE_HOST=localhost
DATABASE_PORT=3306
DATABASE_NAME=chiper_db
DATABASE_USER=root
DATABASE_PASSWORD=password
```

### Variables para la base de datos Payments Gateway

```
# Configuración de la base de datos Pricing
PAYGATE_DATABASE_HOST=localhost
PAYGATE_DATABASE_PORT=3306
PAYGATE_DATABASE_NAME=pricing_db
PAYGATE_DATABASE_USER=root
PAYGATE_DATABASE_PASSWORD=password
```

### Variables para Google Cloud Storage

```
# Configuración de Google Cloud Storage
GCP_PROJECT_ID=tu-proyecto-id
GCP_BUCKET_NAME=tu-bucket-name
GOOGLE_APPLICATION_CREDENTIALS=ruta/a/tu/archivo-credenciales.json
```

## Migraciones y Seeds

### Base de datos Chiper

```
# Generar una migración
pnpm run migration:chiper:generate -- -name=NombreDeLaMigracion

# Ejecutar migraciones pendientes
pnpm run migration:chiper:run

# Revertir la última migración
pnpm run migration:chiper:revert

# Mostrar migraciones
pnpm run migration:chiper:show

# Ejecutar seeds
pnpm run seed:chiper
```

### Base de datos Payments Gateway

```
# Generar una migración
pnpm run migration:paygate:generate -- -name=NombreDeLaMigracion

# Ejecutar migraciones pendientes
pnpm run migration:paygate:run

# Revertir la última migración
pnpm run migration:paygate:revert

# Mostrar migraciones
pnpm run migration:paygate:show

# Ejecutar seeds
pnpm run seed:paygate
```

## Estructura del Proyecto

```
├── src/
│   ├── config/                 # Configuración de la aplicación
│   ├── database/               # Configuración de bases de datos
│   │   ├── chiper/             # Entidades y migraciones para Chiper
│   │   ├── connections/        # Conexiones a bases de datos
│   │   └── paygate/            # Entidades y migraciones para Payments Gateway
│   ├── health/                 # Controlador de health check
│   ├── infraestructure/        # Infraestructura (GCP, etc.)
│   ├── modules/                # Módulos de la aplicación
│   │   └── upload-images/      # Módulo de carga de imágenes
│   └── shared/                 # Código compartido
```

## Endpoints


### Health Check

- GET /health : Verifica el estado de la aplicación.

## Documentación Técnica

Se ha creado documentación técnica detallada para los principales componentes del sistema:


## Comandos Útiles

```
# Iniciar la aplicación en modo desarrollo
pnpm run start:dev

# Construir la aplicación
pnpm run build

# Iniciar la aplicación en modo producción
pnpm run start:prod

# Ejecutar pruebas
pnpm run test

# Ejecutar pruebas con cobertura
pnpm run test:cov

# Ejecutar pruebas e2e
pnpm run test:e2e

# Formatear código
pnpm run format

# Ejecutar linter
pnpm run lint
```

## Documentación API

La documentación de la API está disponible en /api/docs cuando la aplicación está en ejecución en entornos que no son de producción.

## Contribución

1. 1. Crea un fork del repositorio
2. 2. Crea una rama para tu feature ( git checkout -b feature/amazing-feature )
3. 3. Haz commit de tus cambios ( git commit -m 'feat: add some amazing feature' )
4. 4. Haz push a la rama ( git push origin feature/amazing-feature )
5. 5. Abre un Pull Request

## Licencia

© [2025] Chiper Inc. Todos los derechos reservados.

Este software es propiedad de Chiper Inc. y está protegido por leyes de propiedad intelectual y tratados internacionales. La reproducción o distribución no autorizada de este software, o cualquier parte del mismo, resultará en severas sanciones civiles y penales, y será procesada con el máximo rigor de la ley.
