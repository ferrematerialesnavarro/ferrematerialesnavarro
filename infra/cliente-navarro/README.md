# Cliente Navarro: activación controlada
Esta entrega está integrada como módulo opcional de la tienda original. **No está habilitada**: la configuración pública está vacía. No crea cuentas, cobra, altera precios de venta ni inventario. La compra por WhatsApp como invitado sigue igual.

## Requisitos y activación
1. Autorizar un proyecto de Supabase propio y revisar sus límites/costos antes de crearlo. Activar Auth por correo y contraseña con **confirmación de correo obligatoria**; configurar SMTP de producción, límites de envío, protección contra abuso y la URL de redirección exacta de la tienda. No habilitar acceso anónimo a Auth.
2. Ejecutar `001_cliente.sql` en el SQL Editor del proyecto. Las tablas están en un esquema privado; solo las funciones públicas autorizadas pueden leer o escribir datos propios. Revisar la configuración de seguridad del proyecto antes de aceptar clientes reales.
3. Preparar precios: `node tools/cliente-navarro-generar-precios.mjs [precios-oficiales-v3039.json] > precios.sql`. El archivo predeterminado es una instantánea, **no una conexión al precio vivo**. Usar una exportación actual de precios oficiales, revisar diferencias y ejecutar el SQL resultante en el proyecto. No publica datos personales. Repetir al cambiar precios; la sincronización automática con Windows queda pendiente. La tienda bloquea el pedido con cuenta si detecta una diferencia entre el precio mostrado y el servidor. Revisar las exclusiones en `cliente_privado.productos.participa`; por defecto todos participan. No se aplica el 5 % al flete.
4. Publicar un aviso de privacidad revisado por el titular y definir las condiciones de la promoción. Configurar en `cliente-navarro-config.js` solo URL HTTPS del proyecto, clave **publishable/anon pública** y URL del aviso. Nunca usar `service_role`, `sb_secret_`, contraseña de base de datos ni SMTP en el sitio.
5. Probar registro, confirmación del correo, recuperación, domicilio, un pedido de prueba, caducidad y cancelación con dos cuentas antes de anunciar el QR. No modificar el sitio ni la base de producción sin confirmar los puntos anteriores.

## Operación
El cupón se reserva durante 24 horas al preparar un pedido; no equivale a un pago. El cliente envía el pedido a WhatsApp y la tienda confirma disponibilidad, flete y pago. El sistema no descuenta stock ni registra ventas de caja. Un pedido pendiente aparece en el historial del cliente y puede reenviarse. Los pedidos vencidos liberan el cupón al consultar la cuenta. El administrador debe conciliar pedidos reales para evitar que un cupón se vuelva a usar después de cobrar.

En SQL Editor, **solo tras comprobar el cobro real y el folio de venta**, el operador autorizado puede marcar el pedido correspondiente:
```sql
-- Sustituir el UUID por el pedido real verificado; no ejecutar un ejemplo.
-- update cliente_privado.pedidos set estado='liquidado' where id='UUID_REAL' and estado='pendiente';
-- Para cancelar una reserva no cobrada:
-- update cliente_privado.pedidos set estado='cancelado' where id='UUID_REAL' and estado='pendiente';
```
Las ventas como invitado no quedan asociadas automáticamente. La elegibilidad se controla por cuenta de correo confirmada; el celular se captura, no se verifica. Antes de aplicar el descuento en caja, revisar compras previas y posibles cuentas duplicadas. Los datos y el historial quedan privados en la base; definir retención, solicitudes de acceso y eliminación con el titular. La aceptación del aviso y la preferencia de promociones son independientes.

## Verificación
- SQL: `npm install --no-save @electric-sql/pglite` y `node tools/cliente-navarro-sql-test.mjs` (PostgreSQL local simulado, sin datos reales).
- Interfaz: instalar Playwright y Chromium, y ejecutar `CHROMIUM_PATH=/ruta/a/chromium node tools/cliente-navarro-ui-test.cjs`. La API está simulada; cubre móvil y escritorio.
- Las pruebas locales no sustituyen la configuración y prueba real de Auth, correo, permisos y conciliación en el proyecto autorizado.

## Alcance siguiente
Recomendaciones basadas en pedidos efectivamente liquidados, ofertas por categoría, seguimiento de entregas y sincronización automática con caja requieren integración adicional. No se envían promociones sin consentimiento.
