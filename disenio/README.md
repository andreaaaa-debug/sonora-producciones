# Sonora Producciones, sitio web (Next.js)

Sitio público + panel de administración conectado a la API de Sonora Producciones.
Funcionalidad optativa elegida: **C, planificación de turnos**.

## Cómo ejecutarlo

```bash
npm install
cp .env.example .env.local     # y revisa NEXT_PUBLIC_API_URL
npm run dev                    # http://localhost:3000
npm run build && npm start     # versión de producción
```

En Vercel, define la variable `NEXT_PUBLIC_API_URL` (Settings → Environment Variables) y vuelve a desplegar.
El servidor gratuito de Render puede tardar 30–60 s en despertar: las pantallas muestran estados de carga.

## Rutas

| Ruta | Descripción |
| --- | --- |
| `/` | Portada: carrusel de eventos, cartelera con filtros |
| `/events`, `/events/[id]` | Listado y detalle |
| `/events/[id]/comprar`, `/confirmacion` | Compra **simulada** en 3 pasos |
| `/login`, `/registro` | Cuenta de cliente (`/auth/signin`, `/auth/register`) |
| `/admin/login` | Acceso del equipo (`/auth/login`) |
| `/admin` | Panel con indicadores |
| `/admin/eventos` (+ `/nuevo`, `/[id]`) | Listar, crear, editar y eliminar eventos |
| `/admin/promociones` | Promociones |
| `/admin/turnos` | Planificación de turnos (opción C) |

## Diseño

- Paleta cerrada: `#0066FF`, `#111827`, `#F43F8E`, `#FFFFFF` (tokens en `src/app/globals.css`).
- Tipografías: Bebas Neue (títulos y nombres de evento) y Barlow (texto, formularios, tablas), autoalojadas con `@fontsource`.

## Estado de la conexión con la API

Servidor del grupo: `https://sonora-producciones-backend-g4.onrender.com/api` (su `GET /api/features` informa
`shifts: true`, que corresponde a la opción C).

**Confirmado con la documentación entregada (OpenAPI):**
- Promociones: `GET/POST /promotions`, `GET/PUT/PATCH/DELETE /promotions/{id}`. Campos `name`, `code`, `description`,
  `discountPercent`, `validFrom`, `validTo`, `active`. El listado público solo trae las vigentes; con token de admin
  trae todas. Código duplicado → 409 `duplicate_code`.
  Se usan en `/admin/promociones`, en la sección pública "Promociones vigentes" y en el código promocional de la compra
  simulada.
- Login de administración: `POST /auth/login`.

- Personal, turnos y asignaciones (documentación de g4): `GET/POST /staff`, `GET/POST /events/{id}/shifts`,
  `DELETE /shifts/{id}`, `POST /shifts/{id}/assignments[?force=true]` y
  `DELETE /shifts/{id}/assignments/{staffId}`.
  - 409 `assignment_conflict` → se muestran los turnos que se superponen (`details.conflicts`) y se ofrece
    "Asignar de todos modos" (repite con `force=true` y muestra las advertencias).
  - 409 `already_assigned` → se informa que la persona ya está en ese turno.
  - Si `GET /features` informa `shifts: false`, la pantalla indica que el módulo no está activo.

**Pendiente de verificar contra el servidor real:** nunca pude llamar al servidor g4 desde mi entorno, así que todo
se probó contra un servidor de prueba hecho a partir de la documentación. Lo más probable de ajustar es la forma
exacta de `assignments` dentro de cada turno (se leen `staffId`, `staff.name` y `hasConflict`; ver
`normalizeAssignment` en `src/lib/shifts.js`). No se usan todavía `PUT/PATCH /shifts/{id}`,
`GET /staff/{id}/assignments` ni `GET /events/{id}/shifts/distribution`.

## Seguridad y datos

- Ninguna credencial va en el código; solo `NEXT_PUBLIC_API_URL` (pública por diseño).
- Los tokens se guardan en el navegador (localStorage para clientes, sessionStorage para administración), como
  indica el tutorial. Para producción real se recomienda cookie httpOnly.
- La compra es una simulación: no hay cobro ni emisión de entradas, y así se indica en pantalla.
