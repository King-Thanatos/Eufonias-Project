# Formulario de contacto y apertura del proyecto

El formulario está configurado para enviar las solicitudes a `eufoniasdelmagdalena@gmail.com` a través de FormSubmit.

## Importante: cómo abrir el proyecto sin que falten imágenes, estilos o videos

No abras `index.html` desde dentro de la ventana del ZIP ni desde una ruta que contenga `.zip`.

1. Descarga el archivo ZIP a tu computador.
2. Haz clic derecho sobre el ZIP y selecciona **Extraer todo...**.
3. Entra a la carpeta extraída `Pag_Eufonias-Del-Magdalena-main`.
4. Abre `index.html` desde esa carpeta. Deben permanecer juntos `index.html`, `index.js`, `style.css` y la carpeta `img`.

Se corrigió también el nombre de un archivo de imagen que no coincidía con la ruta del HTML.

## Pasos para activar el envío de correo

1. Publica/deploya los archivos extraídos en el mismo proyecto de Vercel donde está alojada la web.
2. Abre la página pública y envía una solicitud de prueba con datos propios.
3. La primera vez, FormSubmit puede enviar un correo de activación a `eufoniasdelmagdalena@gmail.com`. Abre ese correo y pulsa el enlace de confirmación. Revisa también Spam/Correo no deseado.
4. Envía otra prueba y verifica que llegue el mensaje con nombre, contacto, motivo de consulta y mensaje.

Hasta publicar los cambios y confirmar el destinatario en FormSubmit, no debe considerarse activado el envío en la web pública.

## Archivos modificados

- `index.html`: se configuraron los campos de contacto y se corrigió una ruta de imagen.
- `index.js`: envío AJAX al servicio de formularios y mensajes de éxito/error.
- `INSTRUCCIONES_FORMULARIO.md`: pasos para abrir, publicar y activar el formulario.

No se incluyen contraseñas ni claves secretas en el código.
