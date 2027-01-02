# Respaldos de Cliente Navarro 360 en Windows

La base es PostgreSQL administrada en el proyecto del propietario. Conserva una copia fuera de Supabase. Este documento no configura respaldos automáticos ni contiene contraseñas.

## Exportación lógica

1. Instala Supabase CLI y Docker Desktop (con Docker iniciado). Consulta la guía oficial de Supabase para la versión instalada.
2. Crea una carpeta de respaldo **fuera de GitHub y de carpetas públicas**, preferiblemente dentro de una unidad cifrada. Entra a esa carpeta desde PowerShell.
3. Ejecuta `supabase login` y autoriza el acceso en el navegador. No pegues tokens ni contraseñas en el chat.
4. Sustituye PROJECT_REF por la referencia del proyecto que figura en su panel. Revisa el destino antes de ejecutar:

```powershell
supabase db dump --remote=PROJECT_REF -f roles.sql --role-only
supabase db dump --remote=PROJECT_REF -f schema.sql
supabase db dump --remote=PROJECT_REF -f data.sql --use-copy --data-only -x "storage.buckets_vectors" -x "storage.vector_indexes"
```

Si se solicita la contraseña de PostgreSQL, escríbela solo en la terminal segura. Comprueba que cada comando termine correctamente y que los archivos existan. El volcado de solo esquema no contiene los datos. Los archivos de datos pueden contener información personal y hashes de autenticación: mantenlos cifrados y restringidos.

## Custodia y restauración

- Cifra la carpeta o el archivo de respaldo y guarda otra copia en una unidad separada. Conserva la contraseña del cifrado en tu gestor, no junto al respaldo.
- Si se usan archivos de Storage, descarga también los objetos: el volcado de PostgreSQL no guarda los archivos. Configuración de Auth, SMTP, claves, secretos de Vault y ajustes del proyecto pueden requerir respaldo o configuración separados.
- Prueba una restauración en un proyecto aislado antes de depender de la copia. No restaures sobre producción sin revisar permisos, datos y configuración.
- Programa exportaciones periódicas solo después de verificar una copia recuperable en tu PC.

Guía oficial: https://supabase.com/docs/guides/platform/migrating-within-supabase/backup-restore

No subas archivos SQL de datos, contraseñas ni respaldos al repositorio público.
