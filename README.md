# hungry.

Descubridor gastronómico hiperlocal — tres apps en un solo proyecto Next.js:

- **Comensal** (`/`, `/buscar`, `/establecimiento/[id]`, `/pago/[id]`, `/favoritos`, `/evaluaciones`, `/perfil`) — descubre promos, compra con QR, evalúa.
- **Anfitrión** (`/anfitrion`) — dashboard de negocio: menú, promociones, operación del día, suscripción.
- **Admin** (`/admin`) — panel servidor: anfitriones, comensales, evaluaciones, contenido, planes, finanzas, zonas, configuración.

## Desarrollo local

```bash
npx supabase start   # levanta Postgres + Auth local (requiere Docker)
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000).

## Base de datos

El esquema vive en `supabase/migrations/`, los datos de ejemplo en `supabase/seed.sql`. `npx supabase db reset` recrea todo desde cero localmente.

## Despliegue

Vercel + Supabase hosteado (São Paulo). Variables de entorno requeridas: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
