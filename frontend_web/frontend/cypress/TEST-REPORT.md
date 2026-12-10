# Informe de pruebas E2E — Sporting Club Web

## 1. Objetivo

Verificar desde el navegador los flujos principales de autenticación, recuperación de contraseña, vistas públicas, panel de estudiante y administración de usuarios. Las pruebas ejercitan la interfaz React/Vite y observan navegación, mensajes, formularios, permisos de controles y solicitudes/respuestas HTTP interceptadas.

Este informe documenta una corrida automatizada de interfaz. No certifica la integración con una API real, la persistencia en MySQL ni el comportamiento de servicios externos, porque las respuestas de backend se simulan para mantener resultados reproducibles.

## 2. Datos de ejecución

| Dato | Resultado |
|---|---|
| Fecha de ejecución | 9 de diciembre de 2026 |
| Aplicación | `frontend_web/frontend` — React + Vite |
| URL base | `http://127.0.0.1:5173` |
| Cypress | 16.2.1 |
| Navegador | Electron 146, headless |
| Node.js | 24.18.0 |
| Resolución | 1365 × 900 |
| Timeouts de comando/solicitud | 10 s |
| Timeout de respuesta | 30 s |
| Comando reportado | `.\node_modules\.bin\cypress.cmd run --config baseUrl=http://127.0.0.1:5173` |
| Duración reportada | 1 min 23 s |
| Datos de prueba | Fixtures en Cypress; endpoints interceptados con `cy.intercept()` |
| Persistencia | No se usó MySQL ni un backend real |

La suite se descubre con `cypress/e2e/**/*.cy.js`; `cypress/support/e2e.js` registra comandos de inicio de sesión de prueba, respuestas simuladas del dashboard y captura de pantalla al terminar cada caso aprobado.

## 3. Alcance y estrategia

Se cubrieron cinco archivos de especificación. La suite combina:

- **Acciones de usuario:** escribir en formularios, seleccionar controles, pulsar botones y recorrer enlaces/rutas.
- **Aserciones de interfaz:** contenido visible, filas de tablas, alertas, estado de controles y secciones del dashboard.
- **Aserciones de flujo HTTP simulado:** método/ruta, contenido del cuerpo y número de solicitudes; la interceptación no confirma el comportamiento del servidor real.
- **Aislamiento por caso:** limpieza de cookies y almacenamiento local en los `beforeEach` correspondientes; usuarios, categorías, horarios y productos son fixtures.
- **Evidencia:** una captura automática al final de cada caso aprobado y un video por spec. Se activa además captura al fallar.

Las cuentas de prueba incluyen administrador, vendedor, estudiante activo y cuenta inactiva. Los helpers generan un token de prueba y devuelven fixtures para usuarios, estudiantes, categorías, productos, horarios y torneos. Esta preparación no representa autenticación criptográfica ni datos persistidos reales.

## 4. Resultado global

| Spec | Casos | Aprobados | Fallidos | Omitidos | Capturas | Video |
|---|---:|---:|---:|---:|---:|---|
| `auth.cy.js` | 8 | 8 | 0 | 0 | 8 | `videos/auth.cy.js.mp4` |
| `password-recovery.cy.js` | 1 | 1 | 0 | 0 | 1 | `videos/password-recovery.cy.js.mp4` |
| `public.cy.js` | 2 | 2 | 0 | 0 | 2 | `videos/public.cy.js.mp4` |
| `students.cy.js` | 5 | 5 | 0 | 0 | 5 | `videos/students.cy.js.mp4` |
| `users.cy.js` | 10 | 10 | 0 | 0 | 10 | `videos/users.cy.js.mp4` |
| **Total** | **26** | **26** | **0** | **0** | **26** | **5 videos** |

## 5. Detalle de casos ejecutados

El estado PASS significa que las aserciones del caso pasaron con la interfaz y respuestas simuladas descritas en este informe. “Sin CP equivalente” indica que el libro `docs/Casos_Prueba (1).xlsx` no contiene un caso con ese escenario exacto.

| # | Spec / escenario | Trazabilidad | Comprobación principal | Resultado |
|---:|---|---|---|---|
| 1 | `auth.cy.js` — HU01 - inicia sesión con credenciales válidas | HU01, CP-001 | Envía correo/contraseña; espera la interceptación; comprueba ruta `/dashboard`, navegación lateral y token en `localStorage`. | PASS — respuesta simulada |
| 2 | `auth.cy.js` — muestra el catálogo web como sección del dashboard sin cambiar de ruta | Sin CP exacto | Comprueba secciones de portada/catálogo; verifica que `/catalogo` y `/` redirigen al dashboard cuando hay sesión. | PASS |
| 3 | `auth.cy.js` — redirige al dashboard si una sesión activa intenta abrir login o registro | Sin CP exacto | Visita `/login` y `/register` con sesión de prueba y comprueba redirección al dashboard. | PASS |
| 4 | `auth.cy.js` — HU01 - rechaza credenciales inválidas | HU01, CP-002 | Simula HTTP 401; comprueba mensaje de error visible. | PASS — respuesta simulada |
| 5 | `auth.cy.js` — HU01 - informa que una cuenta inactiva no puede iniciar sesión | HU01, CP-003 | Simula HTTP 403; comprueba mensaje de cuenta desactivada. | PASS — respuesta simulada |
| 6 | `auth.cy.js` — HU01 - valida los campos vacíos antes de enviar la petición | HU01, CP-005 | Envía formulario vacío; comprueba validación y cero solicitudes de login. | PASS |
| 7 | `auth.cy.js` — HU01 - bloquea un email con formato inválido | Complementario | Comprueba validez HTML5 del campo y cero solicitudes de login. | PASS |
| 8 | `auth.cy.js` — HU02 - cierra sesión y limpia el token persistido | HU02; sin CP equivalente | Comprueba eliminación de `auth_token` y retorno a `/catalogo`. | PASS |
| 9 | `password-recovery.cy.js` — redirige al formulario, bloquea el correo y permite reenviar el código | Sin CP equivalente en el libro | Comprueba envío de correo, avance a `/reset-password`, campo de correo bloqueado y reenvío. | PASS — respuesta simulada |
| 10 | `public.cy.js` — muestra el catálogo sin iniciar sesión | Escenario público; sin CP exacto | Comprueba encabezado/producto/navbar visibles y ausencia de token de sesión. | PASS — respuesta simulada |
| 11 | `public.cy.js` — registra una cuenta pública de padre con email único | Sin CP exacto | Completa datos, valida que no se permita elegir `role`, y comprueba el cuerpo enviado con `user_type=parent` y `role=user`. | PASS — respuesta simulada |
| 12 | `students.cy.js` — HU - lista estudiantes y categorías | Complementario; sin CP de consulta | Comprueba dos filas fixture y resumen de categorías. No crea ni valida un perfil completo aquí. | PASS — fixture |
| 13 | `students.cy.js` — HU - filtra estudiantes por categoría | Complementario; sin CP exacto | Selecciona categoría 2014 y comprueba que queda Ana Pérez y no Luis Gómez. | PASS — fixture |
| 14 | `students.cy.js` — HU - crea un estudiante con una categoría existente | CP-008, parcial | Completa nombre, apellido, documento y categoría; comprueba `category_id=1` en solicitud y alerta de éxito. No verifica persistencia ni todos los datos del caso Excel. | PASS — parcial, respuesta simulada |
| 15 | `students.cy.js` — muestra la portada completa y el catálogo de productos dentro de Mi Panel | CP-027, complementario | Como rol `user`, comprueba portada, 4 pilares, 3 destacados y producto simulado. | PASS — UI con datos simulados |
| 16 | `students.cy.js` — presenta el próximo entrenamiento y el resumen semanal | CP-029, parcial | Fija el reloj y comprueba día/hora siguiente, tres prácticas, seis horas, dos sedes y filas de horario. | PASS — parcial, fixture |
| 17 | `users.cy.js` — HU05 - lista usuarios en tabla | HU05; sin CP exacto de consulta | Comprueba tabla y presencia de cuentas conocidas. | PASS — fixture |
| 18 | `users.cy.js` — HU06 - crea un usuario nuevo con correo único | HU06, CP-006, parcial | Completa formulario; comprueba email enviado y alerta. No valida unicidad real ni persistencia en listado. | PASS — parcial, respuesta simulada |
| 19 | `users.cy.js` — HU08 - edita los datos de un usuario | HU08, CP-009, parcial | Comprueba URL y nombre en solicitud PUT y alerta de éxito; no valida persistencia real. | PASS — parcial, respuesta simulada |
| 20 | `users.cy.js` — HU09 - activa o desactiva una cuenta y confirma la acción | HU09, CP-010, parcial | Comprueba solicitud PATCH y alerta de desactivación; no prueba un login posterior con esa cuenta. | PASS — parcial, respuesta simulada |
| 21 | `users.cy.js` — HU09 - activa una cuenta inactiva | HU09; extensión de CP-010 | Comprueba `is_active=1` en el PATCH y alerta de activación. | PASS — respuesta simulada |
| 22 | `users.cy.js` — HU10 - elimina un usuario y confirma la acción | HU10; sin CP equivalente (CP-026 elimina producto) | Comprueba solicitud DELETE y alerta de éxito; no confirma borrado persistente en servidor. | PASS — operación de usuario simulada |
| 23 | `users.cy.js` — HU10 - impide la auto-eliminación | HU10; sin CP exacto | Comprueba que el control Eliminar de la cuenta actual está deshabilitado. | PASS |
| 24 | `users.cy.js` — HU09 - impide la auto-desactivación | HU09; sin CP exacto | Comprueba que el control de estado de la cuenta actual está deshabilitado. | PASS |
| 25 | `users.cy.js` — HU05 - restringe al vendedor la eliminación y el cambio de estado | HU05; sin CP exacto | Como vendedor, comprueba controles de eliminar y cambiar estado deshabilitados para otro usuario. | PASS |
| 26 | `users.cy.js` — HU05 - impide al vendedor la auto-eliminación y auto-desactivación | HU05; sin CP exacto | Como vendedor, comprueba controles de eliminar y cambiar estado deshabilitados para sí mismo. | PASS |

## 6. Trazabilidad a los 33 casos del libro

La clasificación indica alcance observado en Cypress, no certificación del backend. Los casos no enumerados como ejecutados no se deben considerar aprobados.

| Casos del libro | Estado en esta suite | Justificación |
|---|---|---|
| CP-001, CP-002, CP-003, CP-005 | Ejecutados — PASS con backend simulado | Se cubre login válido, credenciales incorrectas, cuenta inactiva y campos vacíos. CP-004 (correo no registrado) no tiene prueba Cypress específica. |
| CP-006 | Parcial | Se completa creación y se comprueba la solicitud/alerta; no se prueba correo duplicado ni persistencia. |
| CP-007 | No ejecutado | No hay escenario de correo duplicado. |
| CP-008 | Parcial | Se crea un estudiante con categoría, pero faltan campos del perfil completo y confirmación de persistencia asociada a usuario. |
| CP-009, CP-010 | Parcial | Edición y cambio de estado comprueban solicitud y alerta; no el estado persistido ni su efecto posterior en login. |
| CP-011–CP-025 | No ejecutados como casos de negocio completos | Hay vistas/fixtures de catálogo y horarios, pero no la matriz CRUD/validaciones de horarios, torneos, inscripción ni administración de productos indicada en esos CP. |
| CP-026 | No ejecutado | La prueba E2E elimina un usuario, mientras CP-026 exige eliminar un producto; no son escenarios equivalentes. |
| CP-027 | Parcial | Rol `user` accede al dashboard y se verifican vistas/horarios, pero no se certifican todas las secciones ni permisos desde backend. |
| CP-028 | No ejecutado como caso de estudiante | El rechazo de login se comprueba de forma general con cuenta administrativa, no con el escenario específico de estudiante. |
| CP-029 | Parcial | Se muestran horarios de una categoría simulada; no se verifica aislamiento de categoría real por servidor. |
| CP-030–CP-033 | No ejecutados | No se prueba horario vacío/sin categoría ni consulta de torneos del estudiante con y sin inscripción. |

La hoja de casos contiene las descripciones funcionales pero no nombres de historias de usuario para todos los CP; por ello no se asigna trazabilidad HU donde no está disponible.

## 7. Evidencias

Las 26 capturas están dentro de `cypress/screenshots/`, organizadas por spec; los cinco videos están en `cypress/videos/`. En las capturas generadas por `afterEach`, Cypress usa el nombre del caso y el sufijo `-- after each hook.png`.

| Spec | Carpeta de capturas | Video |
|---|---|---|
| Autenticación | `cypress/screenshots/auth.cy.js/` | `cypress/videos/auth.cy.js.mp4` |
| Recuperación | `cypress/screenshots/password-recovery.cy.js/` | `cypress/videos/password-recovery.cy.js.mp4` |
| Vistas públicas | `cypress/screenshots/public.cy.js/` | `cypress/videos/public.cy.js.mp4` |
| Estudiantes / panel | `cypress/screenshots/students.cy.js/` | `cypress/videos/students.cy.js.mp4` |
| Usuarios | `cypress/screenshots/users.cy.js/` | `cypress/videos/users.cy.js.mp4` |

Los archivos de evidencia se conservan como artefactos independientes para revisar el estado final de cada escenario; los videos muestran la secuencia ejecutada por spec.

### Capturas representativas

Las imágenes a continuación son capturas de pantalla generadas por Cypress al completar casos aprobados. La carpeta de evidencias contiene también las capturas restantes.

#### CP-001 — Inicio de sesión válido

![Login válido y acceso al dashboard](screenshots/auth.cy.js/HU01 - inicia sesión con credenciales válidas -- after each hook.png)

#### CP-002 — Credenciales incorrectas

![Mensaje de rechazo de credenciales](screenshots/auth.cy.js/HU01 - rechaza credenciales inválidas -- after each hook.png)

#### Recuperación — Solicitud y reenvío del código

![Formulario de recuperación y confirmación](screenshots/password-recovery.cy.js/redirige al formulario, bloquea el correo y permite reenviar el código -- after each hook.png)

#### Catálogo público

![Catálogo visible sin sesión](screenshots/public.cy.js/muestra el catálogo sin iniciar sesión -- after each hook.png)

#### Panel y horarios del estudiante

![Próximo entrenamiento y resumen semanal](screenshots/students.cy.js/presenta el próximo entrenamiento y el resumen semanal -- after each hook.png)

#### HU05 — Listado de usuarios

![Listado de usuarios en tabla](screenshots/users.cy.js/HU05 - lista usuarios en tabla -- after each hook.png)

## 8. Validaciones complementarias

- Cypress E2E: **26/26 aprobadas**.
- Build de producción con `npm run build`: **aprobado**.
- ESLint dirigido a Cypress y configuración con `eslint cypress eslint.config.js`: **aprobado**.
- ESLint global (`npm run lint`): **no aprobado**; se reportaron 33 errores y 3 advertencias en archivos de `src/`, fuera de los specs E2E modificados.
- Cypress informó que Electron está obsoleto como navegador de pruebas; considerar migración a Chrome en una tarea futura.

## 9. Reproducción

Desde `frontend_web/frontend`, iniciar el servidor:

```bash
npm run dev -- --host 127.0.0.1
```

En otra terminal, desde la misma carpeta:

```bash
npx cypress run --config baseUrl=http://127.0.0.1:5173
```

La corrida regenera `cypress/screenshots/` y `cypress/videos/`. Revisar el resultado del comando antes de interpretar una evidencia nueva.

## 10. Conclusión y siguientes pasos

La interfaz aprobó los 26 escenarios automatizados implementados y produjo evidencia de cada caso. El resultado respalda los comportamientos visibles especificados en las pruebas, pero las interceptaciones sustituyen la API; por eso no equivale a una prueba integrada ni acredita escrituras de datos.

Para ampliar la certificación funcional se recomienda: (1) añadir ejecución E2E de CP-004, CP-007, CP-011–CP-026 y CP-028–CP-033; (2) completar los escenarios parciales y verificar efectos posteriores; (3) añadir ejecución contra un backend/BD de pruebas aislados; y (4) migrar la ejecución de Electron a un navegador soportado.

## Anexo A. Funciones de soporte y modos de ejecución

Además de los 26 `it()` de los cinco specs, `cypress/support/e2e.js` define comandos personalizados y hooks que preparan la ejecución. Estos helpers no son casos de prueba adicionales ni sustituyen operaciones reales del backend.

| Función / comando | Responsabilidad documentada | Efecto y límite |
|---|---|---|
| `stubDashboardApi(role = 'admin')` | Intercepta GET de usuarios, estudiantes, categorías, productos, horarios, torneos, equipos y detalle de usuario; responde con fixtures para el rol indicado. | Evita dependencia de la BD; no valida persistencia ni el procesamiento del backend. |
| `loginAs(role)` | Registra fixtures e intercepta login con token JWT de prueba; visita `/login`, completa credenciales y verifica `/dashboard`. | Es un inicio de sesión de prueba con respuesta simulada, no autenticación real. |
| `roleUser(role)` | Selecciona la cuenta fixture del rol solicitado; usa el usuario fixture como alternativa si no encuentra coincidencia. | Resuelve datos de prueba, no consulta usuarios del sistema. |
| `tokenFor(id, email, role)` en `support/e2e.js` | Construye la cadena JWT de prueba usada por los comandos de login. | La firma es de prueba; no valida criptografía. |
| `tokenFor(user)` y `loginResponse(user)` en `auth.cy.js` | Construyen el token y el cuerpo de respuesta exitosa que consume el caso de login. | Respuesta estática interceptada; no invoca el endpoint real. |
| `loginAsAdmin()` | Atajo para `loginAs('admin')`. | Prepara la sesión admin usada en escenarios protegidos. |
| `loginAsSeller()` | Atajo para `loginAs('seller')`. | Prepara la sesión de vendedor para comprobar restricciones visibles. |
| `loginAsUser()` | Atajo para `loginAs('user')`. | Prepara el rol de usuario/estudiante usado en pruebas del panel. |
| `loginAsStudent()` | Alias de `loginAs('user')`. | No existe un rol de prueba distinto para estudiante en este helper. |
| Hook global `afterEach` | Captura pantalla al terminar un caso aprobado. | `screenshotOnRunFailure` en `cypress.config.js` habilita también capturas de fallos. |

Los `beforeEach` de los specs limpian cookies y almacenamiento local; los casos que generan diálogos de confirmación configuran el navegador para aceptarlos. El setup emplea cuentas fixture de administrador, vendedor, usuario-estudiante y cuenta inactiva; también dos estudiantes y dos categorías de ejemplo. Los datos se mantienen dentro del navegador de pruebas y las respuestas interceptadas.

### Modos documentados en `cypress/README.md`

Requisitos de ejecución: Node.js/npm y frontend Vite en `http://localhost:5173`. El README también menciona backend en `http://localhost:3000` para escenarios que se quieran ejecutar contra API real; la suite reportada aquí intercepta la API y no depende de ese backend.

Desde `frontend_web/frontend`:

```bash
npm install
npm run dev -- --host 0.0.0.0
npx cypress open
npx cypress run
npx cypress run --spec "cypress/e2e/auth.cy.js"
```

El flujo de actualización de usuario usa `PUT /api/users/:id`, y el caso E2E comprueba la URL y el cuerpo de esa solicitud interceptada. Los errores de login se comprueban con `.alert-error`. Ninguna de esas aserciones constituye persistencia real en MySQL.
