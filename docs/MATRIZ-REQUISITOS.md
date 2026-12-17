# Matriz de requisitos y respaldo en el código

Servidor de la API: `https://sonora-producciones-backend-g4.onrender.com/api`.
Estado: **Hecho** = implementado y probado; **Parcial** = implementado con una brecha declarada; **Pendiente** = no implementado.

| ID | Requisito | Estado | Dónde está en el código | Endpoints | Prueba |
| --- | --- | --- | --- | --- | --- |
| F1 | Página de inicio | Hecho | `src/app/(site)/page.js`, `src/components/HeroCarousel.js`, `PromotionsStrip.js` | `GET /events`, `GET /promotions` | RP-01 |
| F2 | Listado de eventos | Hecho | `src/app/(site)/events/page.js`, `components/EventExplorer.js` | `GET /events` | RP-02 a RP-04 |
| F3 | Detalle del evento | Hecho | `src/app/(site)/events/[id]/page.js` | `GET /events/{id}` | RP-05 |
| F4 | Compra simulada | Hecho | `src/components/PurchaseFlow.js`, `events/[id]/comprar/page.js` | `GET /events/{id}`, `GET /promotions` | RP-06 a RP-08 |
| F5 | Confirmación | Hecho | `src/app/(site)/confirmacion/page.js` | (simulado) | RP-09 |
| F6 | Dashboard admin | Hecho | `src/app/admin/(panel)/page.js` | `GET /events` | RP-12 |
| F7 | Listado admin de eventos | Hecho | `src/app/admin/(panel)/eventos/page.js` | `GET /events` | RP-13 |
| F8 | Crear evento | Hecho | `eventos/nuevo/page.js`, `components/admin/EventForm.js` | `POST /events` | RP-14, RP-15 |
| F9 | Editar evento | Hecho | `eventos/[id]/page.js` | `PUT/PATCH /events/{id}` | RP-16 |
| F10 | Eliminar con confirmación | Hecho | `components/ConfirmDialog.js` | `DELETE /events/{id}` | RP-17 |
| F11 | Promociones | Hecho | `admin/(panel)/promociones/page.js`, `src/lib/promotions.js` | `/promotions` (GET, POST, PATCH, DELETE) | RP-18 a RP-21 |
| C | Optativa: turnos y personal | **Parcial** | `admin/(panel)/turnos/page.js`, `src/lib/shifts.js` | `/staff`, `/events/{id}/shifts`, `/shifts/{id}`, `/shifts/{id}/assignments` | RP-22 a RP-28 |
| R1 | Navegación | Hecho | `SiteHeader.js`, `admin/AdminShell.js` | | RP-10 |
| R2 | Validaciones | Hecho | `EventForm.js`, `PurchaseFlow.js`, formularios de login y registro | | RP-07, RP-15, RP-19 |
| R3 | Componentes reutilizables | Hecho | `src/components/ui.js`, `Modal.js`, `ConfirmDialog.js` | | revisión de código |
| R4 | Estados de interfaz | Hecho | `src/lib/useAsync.js`, `components/ui.js` | | RP-03, RP-04 |
| R5 | Integración con la API | Hecho | `src/lib/api.js`, `events.js`, `promotions.js`, `shifts.js` | todos | RP-29 |
| R6 | Consistencia de datos | Hecho | `admin/(panel)/eventos/page.js` | | RP-17 |
| R7 | Diseño responsivo | Hecho | `src/app/globals.css`, `AdminShell.js` | | RP-11 |
| R8 | Confirmaciones | Hecho | `ConfirmDialog.js` | | RP-17, RP-21, RP-28 |
| R9 | Despliegue | Hecho | Vercel | | RP-30 |
| R10 | Organización del código | Hecho | `src/app`, `src/components`, `src/lib` | | revisión de código |

## Brechas declaradas (funcionalidad optativa C)

1. **Modificar fecha u horario de un turno existente:** la API de g4 lo permite (`PUT/PATCH /shifts/{id}`), pero la pantalla todavía no ofrece «Editar turno».
2. **Distribución del personal por evento, horario o función:** no se usa `GET /events/{id}/shifts/distribution`. Se muestran turnos y horas por persona dentro del evento seleccionado.
3. **Forma de la persona dentro de un turno:** la documentación entrega el ejemplo vacío; el código acepta las formas probables y debe verificarse con datos reales (RP-23).

## Otras limitaciones

- La compra es una simulación: no hay pago ni emisión de entradas.
- No hay filtro por categoría de evento porque la API no entrega ese campo.
- El servidor gratuito de Render tarda hasta 60 s en responder si estaba dormido.
