# Prompts iniciales — Historia de usuario: Añadir Candidato

**Alumno:** MJTR  
**Repositorio base:** https://github.com/LIDR-academy/AI4Devs-lab-ides-202602-Seniors  
**Herramienta usada:** Claude Code (CLI)

---

## Ticket 1 — Modelo de datos y migración

**Prompt usado:**

> Necesito añadir un modelo `Candidate` al schema de Prisma del proyecto ATS. El candidato debe tener: nombre, apellido, email (único), teléfono, dirección, educación, experiencia laboral y URL del CV. Añade el modelo al archivo `backend/prisma/schema.prisma` manteniendo el modelo `User` existente.

**Resultado:** Se añadió el modelo `Candidate` con todos los campos requeridos y los campos de auditoría (`createdAt`, `updatedAt`).

---

## Ticket 2 — Backend: endpoint POST /candidates

**Prompt usado:**

> En el backend Express + TypeScript del proyecto ATS (archivo `backend/src/index.ts`), necesito implementar:
> 1. Un endpoint `POST /candidates` que reciba los datos del formulario (nombre, apellido, email, teléfono, dirección, educación, experiencia) y un archivo CV opcional en formato PDF o DOCX (máx. 10 MB).
> 2. Validación de campos obligatorios (nombre, apellido, email) y formato de email.
> 3. Manejo de errores: email duplicado (Prisma P2002), archivo con formato no permitido, errores de conexión.
> 4. CORS habilitado para que el frontend en puerto 3000 pueda llamar al backend en 3010.
> 5. Los archivos subidos deben guardarse en una carpeta `uploads/` y servirse como estáticos.
> Usa `multer` para la subida de ficheros y `cors` para los headers.

**Resultado:** Endpoint `POST /candidates` funcional con validación, subida de CV y manejo de errores. También se añadió `GET /candidates` para futuros listados.

---

## Ticket 3 — Frontend: formulario añadir candidato

**Prompt usado:**

> En el frontend React + TypeScript del proyecto ATS (`frontend/src/App.tsx`), reemplaza la pantalla por defecto de Create React App con una interfaz ATS que incluya:
> 1. Un dashboard con un botón/card claramente visible para "Añadir candidato".
> 2. Al pulsarlo, un formulario con los campos: nombre*, apellido*, email*, teléfono, dirección, educación (textarea), experiencia laboral (textarea) y subida de CV (PDF/DOCX).
> 3. Validación en cliente: campos obligatorios, formato email, extensión del archivo.
> 4. Al enviar, llamada `POST http://localhost:3010/candidates` con `multipart/form-data`.
> 5. Mensaje de confirmación de éxito o mensaje de error (incluyendo error de conexión con el servidor).
> 6. Compatible con móvil (responsive).
> Añade también el CSS necesario en `App.css` para que la interfaz sea clara y usable.

**Resultado:** Formulario completo con validación doble (cliente + servidor), feedback visual de estado (cargando, éxito, error) y diseño responsive.

---

## Decisiones técnicas tomadas

- Se eligió **multer** para la subida de ficheros por su integración directa con Express y soporte de `diskStorage`.
- La URL del CV se guarda como ruta relativa (`/uploads/filename`) en la base de datos, sirviendo los ficheros como estáticos desde Express.
- El frontend usa `process.env.REACT_APP_API_URL` con fallback a `http://localhost:3010` para facilitar configuración en distintos entornos.
- Se usó `FormData` nativo del navegador para el envío multipart, sin librerías adicionales en el frontend.
