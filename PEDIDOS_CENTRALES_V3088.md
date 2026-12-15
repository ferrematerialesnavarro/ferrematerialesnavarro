# V3088 — Integración central pendiente de instalación

Rama de revisión; NO desplegar en producción sin el adaptador. El panel privado original y el sitio de recepción no están editables desde el repositorio. Actualmente no se verificó una API privada para listar pedidos ni una transacción conjunta con inventario. 

## Contrato
POST /pedidos-v3088, autenticación Bearer existente + deviceId/deviceToken, validar contra Windows y resolver caja del servidor. Nunca confiar en caja enviada por cliente. Respuestas version:3088, box, ok. list: orders, complete:true (lista íntegra y validada de pedidos operativos y entregados pendientes de cobro, con alertas del servidor). move: id, version (concurrencia optimista), stage, operation, confirmDelivery. Devuelve order confirmado. El servidor calcula alertas y compromiso, no aceptar inventario ni importes del navegador.

## Antes de activar
1. Recuperar código fuente editable de recepción /pedidos y puente Windows actual. Reconciliar los pedidos anteriores y verificar que no se descontaron. No migrar automáticamente registros previos. Distinguir invitados de pedidos de mostrador ya registrados.
2. Implementar adaptador de almacén autoritativo: transacción durable serializable incluyendo pedidos, stock real, movimiento único por id, operación única, auditoría. El núcleo CJS requiere este contrato; no es un servidor ejecutable. No usar conteos separados, ni base paralela de stock. En caso de conflicto o error rollback completo. Publicación de existencias después de commit, con cola durable e idempotente.
3. Recepción de nuevos pedidos: id original único, validación de filas y precios del servidor, origin guest, stockPolicy on_delivery, stage new, version 0, stockApplied false; compromiso calculado aparte. Mantener venta/pago separados. No pasar el pedido por cierre de caja que ya descuenta stock; conciliar con reportes en una única operación sin doble movimiento.
4. Habilitar cliente JS tras verificar list/move, y comprobar permisos invitados, dos cajas concurrentes, recuperación tras interrupción, confirmación de pago separada, stock público e historial. Notificar con navegador abierto y sonido habilitado. Notificaciones push necesitan servicio adicional. No se modifica el panel original en esta rama.

Pruebas del núcleo con almacén simulado: 17; no se han ejecutado contra Windows real.