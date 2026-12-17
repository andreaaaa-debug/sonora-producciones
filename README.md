# Sonora Producciones

## Descripción

Proyecto desarrollado para la asignatura Diseño de Software de la Universidad Católica del Norte, cuyo objetivo es proponer e implementar una solución frontend para Sonora Producciones.

La plataforma busca mejorar la experiencia de los usuarios mediante la visualización de eventos, consulta de información y simulación de compra de entradas. Además, contempla funcionalidades administrativas para la gestión de eventos, de acuerdo con los requerimientos establecidos por el cliente.

## Sitio web (Next.js)

Sitio público + panel de administración conectado a la API de Sonora Producciones.
Funcionalidad optativa elegida: **C, planificación de turnos**.

## Instalación base

Se requiere tener instalada la siguiente versión de Node.js:

- Node.js 24.22.2

Descarga: https://nodejs.org/en/download

## Tecnologías utilizadas

- React
- JavaScript
- HTML
- CSS
- Node.js
- Vite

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

## Estructura del proyecto

```
src/app/(site)/        sitio público: inicio, eventos, compra simulada, confirmación
src/app/(auth)/        cuenta de cliente: login y registro
src/app/admin/         área administrativa: panel, eventos, promociones, turnos
src/components/        componentes reutilizables (ui, Modal, ConfirmDialog, tarjetas, carrusel, compra)
src/lib/               acceso a la API (api.js, events.js, promotions.js, shifts.js), sesión y utilidades
docs/                  matriz de requisitos y registro de pruebas
```

## Tecnologías

Next.js 16 (App Router), React 19, Tailwind CSS 4, `@fontsource/bebas-neue` y `@fontsource/barlow`, ESLint.

## Variables de entorno

| Variable | Uso | Valor |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Dirección base de la API | `https://sonora-producciones-backend-g4.onrender.com/api` |

No hay credenciales en el repositorio. El usuario de administración lo entrega el docente y se escribe solo en `/admin/login`.
Para un cliente de demostración basta con crear una cuenta en `/registro` con datos ficticios.

## Documentación de respaldo

- [Matriz de requisitos y rutas del código](docs/MATRIZ-REQUISITOS.md)
- [Registro de pruebas](docs/REGISTRO-PRUEBAS.md)

## Limitaciones conocidas

- La compra es simulada: no hay pago ni emisión de entradas.
- Turnos (opción C): falta editar un turno existente y la vista de distribución por función; ver la matriz.
- No hay filtro por categoría: la API no entrega ese campo.
- El servidor gratuito de Render puede tardar hasta 60 s en despertar.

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

## Autores

* Joaquin Astorga
* Francisca Farias
* Andrea Lopez
* Valentina Palma
