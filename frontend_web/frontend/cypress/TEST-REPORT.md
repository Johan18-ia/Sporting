# Informe de pruebas E2E — Sporting Club

## Datos de ejecución

| Campo | Resultado |
|---|---|
| Fecha | 9 de diciembre de 2026 |
| Frontend | React + Vite, `http://127.0.0.1:5173` |
| Cypress | 16.2.1 |
| Navegador | Electron 146, headless |
| Node.js | 24.18.0 |
| Comando | `.\node_modules\.bin\cypress.cmd run --config baseUrl=http://127.0.0.1:5173` |
| Duración | 1 min 23 s |
| Datos | API simulada con `cy.intercept()`; sin conexión a MySQL |

## Resumen

Se ejecutaron los cinco specs E2E del frontend web: **26 pruebas aprobadas, 0 fallidas, 0 omitidas**. Cypress guardó **26 capturas de pantalla** (una al terminar cada prueba aprobada) y **5 videos** (uno por spec).

| Spec | Pruebas | Aprobadas | Capturas | Video |
|---|---:|---:|---:|---|
| `auth.cy.js` | 8 | 8 | 8 | `videos/auth.cy.js.mp4` |
| `password-recovery.cy.js` | 1 | 1 | 1 | `videos/password-recovery.cy.js.mp4` |
| `public.cy.js` | 2 | 2 | 2 | `videos/public.cy.js.mp4` |
| `students.cy.js` | 5 | 5 | 5 | `videos/students.cy.js.mp4` |
| `users.cy.js` | 10 | 10 | 10 | `videos/users.cy.js.mp4` |
| **Total** | **26** | **26** | **26** | **5 videos** |

Las imágenes están organizadas por spec en [`screenshots/`](./screenshots/) y los videos en [`videos/`](./videos/).

## Procesos verificados

- **Autenticación (8):** inicio válido, credenciales incorrectas, cuenta inactiva, validaciones de formulario, cierre de sesión, rutas para sesión activa y catálogo integrado al dashboard.
- **Recuperación de contraseña (1):** solicitud y reenvío del código; el correo queda bloqueado en el formulario de restablecimiento.
- **Vistas públicas (2):** catálogo sin sesión y registro público de padre.
- **Estudiantes y panel (5):** listado, filtro por categoría, creación, portada y catálogo del panel, próximo entrenamiento y resumen semanal.
- **Usuarios (10):** listado, creación, edición, activación/desactivación, eliminación y restricciones de permisos para administrador y vendedor.

## Ajustes realizados

Se alinearon los selectores y textos de los tests de catálogo, estudiantes y usuarios con la interfaz actual: el catálogo usa el título y las clases `ph-*` vigentes, y los listados de estudiantes y usuarios se presentan en tablas, no en tarjetas. Se habilitó la captura automática después de cada prueba aprobada. También se configuraron los globals de Cypress/Mocha para que ESLint pueda revisar los specs y el archivo de soporte.

No fue necesario cambiar la aplicación. La suite intercepta las solicitudes para que los casos sean repetibles; por lo tanto, valida la interfaz y las solicitudes/respuestas simuladas, pero **no demuestra persistencia real ni integración con el backend o MySQL**.

## Validación adicional

- Cypress E2E: **aprobado**, 26/26.
- Build de producción (`npm run build`): **aprobado**.
- ESLint de Cypress y su configuración (`eslint cypress eslint.config.js`): **aprobado**.
- ESLint completo (`npm run lint`): **no aprobado**; reporta 33 errores y 3 advertencias en archivos de `src/`, fuera de los archivos E2E actualizados. La salida completa está disponible al repetir el comando.

Cypress mostró además un aviso de que Electron está obsoleto como navegador de pruebas; conviene migrar a Chrome en una tarea futura.

## Repetir la ejecución

Desde `frontend_web/frontend`, iniciar Vite:

```bash
npm run dev -- --host 127.0.0.1
```

En otra terminal, desde la misma carpeta:

```bash
npx cypress run
```

Las capturas y videos se regeneran en `cypress/screenshots` y `cypress/videos`.
