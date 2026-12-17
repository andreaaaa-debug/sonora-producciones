# Registro de pruebas

Dos columnas de resultado, para no confundir lo que se probó en desarrollo con lo que se probó en el sitio publicado:

- **Servidor simulado**: pruebas automatizadas con Playwright contra un servidor local que imita los contratos documentados (10 y 11 de diciembre de 2026). No usó el servidor real.
- **Despliegue (g4)**: se completa a mano sobre la URL pública de Vercel. Anotar `OK`, `Falla` o `No probado`, fecha y quién la hizo.

| ID | Caso | Resultado esperado | Servidor simulado | Despliegue (g4) | Fecha · responsable |
| --- | --- | --- | --- | --- | --- |
| RP-01 | Abrir el inicio | Carrusel y eventos visibles; el carrusel cambia con flechas y selector | OK | | |
| RP-02 | Abrir el listado de eventos | Tarjetas ordenadas | OK | | |
| RP-03 | Buscar «rock» | Se filtran los resultados | OK | | |
| RP-04 | Buscar algo inexistente | Mensaje «Sin coincidencias» | OK | | |
| RP-05 | Abrir el detalle de un evento | Datos del evento elegido; botón para comprar | OK | | |
| RP-06 | Comprar: elegir entradas y continuar | Avanza solo con una selección válida | OK | | |
| RP-07 | Comprar: datos incompletos | Mensajes de validación | OK | | |
| RP-08 | Comprar con código promocional (válido y vencido) | Aplica descuento o informa que no está vigente | OK | | |
| RP-09 | Confirmación | Resumen coherente y referencia SIM-… | OK | | |
| RP-10 | Navegación por encabezado y menú | Todas las secciones accesibles | OK | | |
| RP-11 | Vista móvil de 12 rutas | Sin desborde horizontal | OK | | |
| RP-12 | Dashboard admin | Indicadores y accesos directos | OK | | |
| RP-13 | Listado admin de eventos | Tabla con acciones | OK | | |
| RP-14 | Crear evento con datos válidos | Aparece en el listado | OK | | |
| RP-15 | Crear evento vacío | 8 mensajes de validación | OK | | |
| RP-16 | Editar evento | Cambios visibles | OK | | |
| RP-17 | Eliminar evento: cancelar y confirmar | Cancelar conserva; confirmar lo quita de la tabla | OK | | |
| RP-18 | Promociones: listar | Todas con estado (vigente, vencida, inactiva) | OK | | |
| RP-19 | Promoción vacía | Mensajes de validación | OK | | |
| RP-20 | Promoción con código repetido | Error 409 en el campo código | OK | | |
| RP-21 | Crear y eliminar promoción | Código en mayúsculas; eliminar pide confirmación | OK | | |
| RP-22 | Turnos: seleccionar evento y ver turnos | Lista con cupos y estado | OK | | |
| RP-23 | Turnos: asignar persona | Aparece con su nombre real | OK | | |
| RP-24 | Turnos: asignar con superposición | Se muestran los turnos en conflicto | OK | | |
| RP-25 | Turnos: «Asignar de todos modos» | Se asigna y queda marcado | OK | | |
| RP-26 | Turnos: quitar asignación | Desaparece de la lista | OK | | |
| RP-27 | Turnos: crear turno y nueva persona (validaciones) | Mensajes y alta correcta | OK | | |
| RP-28 | Turnos: eliminar turno | Pide confirmación | OK | | |
| RP-29 | Errores de la API | Mensaje claro y botón de reintento | OK (login incorrecto, 409) | | |
| RP-30 | Sitio desplegado | URL pública carga con datos reales | — | | |

**Problemas conocidos:** ver «Brechas declaradas» en `MATRIZ-REQUISITOS.md`.
