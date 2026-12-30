# ZonaCómic: tienda

Tienda en línea de cómics nuevos, portadas variantes, ejemplares usados y mercancía. Es una demo de portafolio pensada para ejecutarse en local: los pagos usan Stripe en modo prueba y no se cobra nada.

Forma parte de tres repositorios:

| Repositorio | Qué es | Puerto |
| --- | --- | --- |
| `comic-store-api` | API (NestJS) | 3001 |
| `comic-shop-store` | Esta tienda (Next.js) | 3000 |
| `comic-shop-admin` | Panel de administración (Next.js) | 3002 |

## Qué se puede hacer

- Ver novedades, preventas y destacados en la portada.
- Buscar en el catálogo y filtrar por editorial, tipo, estado (nuevo o usado) y preventa.
- Elegir una variante en la ficha del producto y añadirla al carrito, que se guarda en el navegador.
- Reservar preventas hasta su fecha límite.
- Seguir series y administrar los próximos números en «Mi pull list»: elegir portada y cantidad, omitir alguno y pagarlos juntos antes de la fecha límite.
- Crear una cuenta con correo y contraseña, y guardar teléfono y direcciones de envío.
- Recibir a domicilio o recoger en la tienda.
- Pagar en la página de Stripe y seguir el pedido en «Mis pedidos», donde también se puede retomar el pago o cancelar mientras esté pendiente.

Las preventas y los artículos disponibles se pagan en pedidos separados.

## Requisitos

- Node.js 20.9 o posterior
- pnpm 10
- La API en marcha, con su base de datos
- Un proyecto de Supabase para las cuentas de los clientes

## Configuración

```bash
pnpm install
cp .env.example .env
```

| Variable | Valor |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | URL de la API: `http://localhost:3001` |
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto de Supabase, el mismo que usa la API |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave anon (publishable) del proyecto. Nunca la service role: estas variables llegan al navegador |

Next.js incluye estas variables al compilar, así que después de cambiarlas hay que reiniciar `pnpm dev` o repetir `pnpm build`.

Sin las variables de Supabase, el catálogo y el carrito funcionan, pero no se puede iniciar sesión ni comprar.

## Arranque

1. Inicia la API (puerto 3001) siguiendo su README. Para que los pagos se confirmen, también debe estar activo `stripe listen`.
2. Inicia la tienda:

   ```bash
   pnpm dev
   ```

3. Abre [http://localhost:3000](http://localhost:3000).

El panel de administración es opcional para comprar, pero hace falta para dar de alta productos y marcar pedidos como enviados.

Para probar un pago con tarjeta en Stripe usa `4242 4242 4242 4242`, cualquier fecha futura y cualquier CVC.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo en el puerto 3000 |
| `pnpm build` | Compila para producción |
| `pnpm start` | Sirve la versión compilada en el puerto 3000 |
| `pnpm lint` | Revisa el código con ESLint |
| `pnpm typecheck` | Genera los tipos de rutas y revisa TypeScript |
