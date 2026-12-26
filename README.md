# Silvestra Joyería, sitio web y panel

Sitio en Next.js + TypeScript con panel de administración Payload CMS y pago en línea con Stripe (modo de prueba).

## Usarlo en tu computadora

1. Copia `.env.example` como `.env` y llena `PAYLOAD_SECRET` (cualquier texto largo y aleatorio).
2. `npm install`
3. `npm run dev` y abre:
   - Sitio: http://localhost:3000
   - Panel: http://localhost:3000/admin
4. La primera vez, si la base de datos está vacía: `npm run seed` carga las piezas, el diario y los textos del boceto aprobado.

## Qué se edita en el panel

| Sección del panel | Qué cambia en el sitio |
| --- | --- |
| Catálogo › Piezas | Cada joya: fotos, descripción, materiales, medidas, precio en MXN, estado (Pieza única / Disponible / Por encargo / Vendida), si sale en el inicio |
| Catálogo › Colecciones | La primera colección (en preparación) y las siguientes |
| Catálogo › Tipos de pieza | Los filtros del catálogo (Aretes, Collares…) |
| Contenido › Diario | Entradas, notas breves y bitácoras, con bloque "Par de fotos" |
| Contenido › Páginas de ayuda | Envíos y devoluciones, cuidado, aviso de privacidad |
| Contenido › Fotos | Todas las fotos subidas |
| Tienda › Pedidos | Pagos que llegan de Stripe; tú marcas el envío y la guía |
| Tienda › Suscriptores | Correos del formulario; se pueden exportar a CSV |
| Textos del sitio | Portada, franja lavanda de lanzamiento, Sobre Silvestra, contacto, textos de compra, pie de página, descripción para Google |

Piezas y diario tienen **borradores**: "Guardar borrador" no cambia el sitio; con el botón de vista previa ves cómo quedaría; "Publicar cambios" lo hace visible.

## Cómo funciona la venta

- La ficha muestra **Comprar en línea** solo si la pieza tiene precio, está Disponible o es Pieza única, y Stripe está configurado. Siempre hay **Comprar por WhatsApp**.
- El precio se lee de la base de datos en el servidor; el navegador no puede cambiarlo.
- Al iniciar el pago la pieza queda **apartada** 35 minutos (4 días si se eligió OXXO). Si dos personas llegan a la vez, solo una puede pagar.
- La pieza pasa a **Vendida** únicamente cuando Stripe confirma el pago por webhook firmado (`/tienda/webhook`). Las vendidas pasan al Archivo y no muestran botón de compra.
- Si por alguna razón llega un pago de una pieza que ya estaba vendida, el pedido queda en "Revisar" y el tablero lo avisa para reembolsar.
- **Candado de cobros reales**: con una llave `sk_live_` el pago en línea se apaga solo, salvo que `PAGOS_REALES=si`.

Prueba automática de esta lógica (simula Stripe, no cobra nada y deja la base como estaba):

```
npm run payload run src/scripts/prueba-tienda.ts
```

### Probar Stripe en modo de prueba

1. Crea una cuenta en stripe.com y copia la llave secreta de **prueba** (`sk_test_…`) en `STRIPE_SECRET_KEY`.
2. Instala Stripe CLI y ejecuta `stripe listen --forward-to localhost:3000/tienda/webhook`. Copia el `whsec_…` que muestra en `STRIPE_WEBHOOK_SECRET`.
3. Ponle precio a una pieza en el panel y compra con la tarjeta de prueba `4242 4242 4242 4242` (cualquier fecha futura y CVC).
4. Para OXXO, actívalo en Stripe › Configuración › Métodos de pago.

## Variables de entorno

Todas las llaves van solo en variables de entorno (`.env` en local, configuración del hosting en producción). Ver `.env.example`.

## Subir a Vercel

1. En Vercel: **Add New › Project** e importa este repositorio. Framework: Next.js (lo detecta solo).
2. En el proyecto, pestaña **Storage**:
   - crea una base **Neon (Postgres)**; Vercel agrega `DATABASE_URL` solo;
   - crea un **Blob store**; Vercel agrega `BLOB_READ_WRITE_TOKEN` solo.
3. En **Settings › Environment Variables** agrega:
   - `PAYLOAD_SECRET`: texto largo y aleatorio (distinto al de tu computadora).
   - `NEXT_PUBLIC_SITE_URL`: la dirección del proyecto, ej. `https://silvestra.vercel.app` (sin diagonal final).
   - `PAGOS_REALES=no` e `INDEXAR=no`.
   - `STRIPE_SECRET_KEY` y `STRIPE_WEBHOOK_SECRET` cuando tengas la cuenta de Stripe (llaves de prueba).
4. **Deploy**. El build (`vercel-build`) aplica las migraciones de la base de datos y luego compila.
5. Abre `/admin`: la primera vez te pide crear tu usuaria.
6. Cargar el contenido del boceto en producción (opcional, una sola vez y con la base vacía): en tu computadora pon en `.env` la `DATABASE_URL` de Neon y el `BLOB_READ_WRITE_TOKEN` de Vercel, y ejecuta `npm run seed`. Después regresa tu `.env` a `DATABASE_URL=file:./silvestra.db`.
7. Webhook de Stripe: en Stripe › Desarrolladores › Webhooks agrega `https://TU-DOMINIO/tienda/webhook` con los eventos `checkout.session.completed`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed` y `checkout.session.expired`. Copia el secreto `whsec_…` en `STRIPE_WEBHOOK_SECRET` y vuelve a desplegar.

Notas:
- Si cambias campos del panel en el código, crea una migración nueva con `DATABASE_URL=postgres://… npm run payload migrate:create nombre`.
- `INDEXAR=si` solo cuando se lance el sitio.
