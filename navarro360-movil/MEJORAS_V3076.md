# NAVARRO 360 — V3076 (rama de revisión)

Sin calculadora ni cambios al panel. No modifica datos operativos.

## Implementado
- Índice incremental de altas/cambios/bajas del buscador; consultas externas conservan ruta anterior. Mantiene normalización, ranking y códigos.
- Productos frecuentes: actualización tras registrar un ticket y sondeo de respaldo menos frecuente.
- Diagnóstico y consulta de mercancía para cajas reconocidas; estado local, stock, ventas locales y candidatos de descripción idéntica sin marca, únicamente con existencia confirmada. No declara equivalencia técnica ni rotación global.

## Pendiente de integración real
- Devoluciones/cambios: API autenticada con ID idempotente, referencia a venta original, cantidad máxima descontando devoluciones previas, transacción inventario+contabilidad, reversión según forma de pago, auditoría y confirmación. Nunca incrementar stock por una devolución no confirmada.
- Contingencia: conservar intento local, sin crear folio definitivo offline ni duplicar ventas; reconciliar con reserva central. Si se quiere vender con Windows apagado requiere coordinador compartido disponible.
- Consulta sin internet implementada en esta rama: copia de códigos, nombres y últimos precios visibles en IndexedDB; pantalla de solo lectura, sin stock, carrito ni cobro. Fecha de guardado no equivale a vigencia. Pendiente comprobar en Safari/PWA sin red y tras actualización de service worker.
- Respaldo automático: programar snapshot cifrado del almacén real de Windows y comprobar restauración; no almacenar credenciales en GitHub.
- Frecuentes globales, historial de movimientos y rotación de 30/60/90 días: endpoint autorizado de ventas y movimientos históricos; verificar cobertura antes de clasificar sin venta. El historial local solo retiene 100 tickets como máximo.
- Carga bajo demanda: mapear dependencias entre scripts administrativos antes de cambiar su orden; comprobar las cuatro cajas.

## Verificación antes de publicar
Comparar resultados de búsqueda antes/después para medidas, códigos y altas/bajas; venta de prueba con folio, reimpresión, guardado/recuperación, crédito, invitado, pérdida de red, y reconocimiento desde pantalla de inicio de iPhone. No ejecutar ventas reales como prueba sin autorización.
