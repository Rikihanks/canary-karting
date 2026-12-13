# Scripts antiguos — NO EJECUTAR

Se guardan solo como referencia histórica.

- `migrate.js`: importa desde las hojas antiguas de Google Sheets y **borra todos los resultados** de la base de datos.
- `migrate-cols.js` y `migrate_v3.js`: añadían columnas a mano. Ya no hacen falta: `src/db.ts` crea y migra todas las columnas al arrancar el backend.

Si necesitas cambiar el esquema, hazlo en `src/db.ts`.
