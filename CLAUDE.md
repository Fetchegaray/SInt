# SInt · reglas del proyecto

Herramienta web de Fernando Etchegaray para diseñar interiores de placares. Es la cuarta del paquete (`prevision-meteo`, `BP-cal`, `tableros`, `SInt`). Se publica en GitHub Pages y más adelante pasa al VPS.

## Estructura
- `index.html`: estructura de pantalla. Sin código en línea: la CSP (`script-src 'self'`) lo bloquea.
- `js/nucleo.js`: materiales, modelo, medidas (`med`), tableros (`armar`), componentes ubicados (`componentes`), herrajes, tapacanto, costo y avisos. De `armar()` salen el 2D, el 3D, el corte y el instructivo: no calcular piezas en otro lado.
- `js/corte.js`: acomodo en placas. `js/dibujo.js`: vistas como lista de formas, que sale a SVG, PDF y DXF. `js/vista3d.js`: 3D, puertas, choques, vista explosiva e imágenes.
- `js/armado.js`: instructivo. `js/exportar.js`: PDF, DXF, CSV y ZIP. `js/editor.js`: arrastrar, estirar y medir.
- `js/formularios.js`: secciones de datos. `js/almacen.js`: guardado en el navegador. `js/sesion.js`: ingreso, guardado en la base y Cuenta. `js/app.js`: pantallas, historial y arranque.
- Son scripts clásicos que comparten el ámbito global: importa el orden en `index.html`.

## Datos
- Medidas en mm. `x` a lo ancho, `y` altura, `z` del fondo al frente.
- El hueco tiene `an` (frente, medio, fondo), `al` (izquierda, derecha) y `pf` (izquierda, medio, derecha). `alto` y `prof` se derivan: son los menores.
- `revisar()` completa y limpia todo proyecto que entra. Al sumar un campo, darle valor por defecto ahí.
- A la base se entra solo por `public.sint_*` (`prevision-datos/supabase/021_sint.sql`). Roles y módulos salen del master.

## Reglas
- Escapar con `esc()` todo texto del usuario.
- Lo que se dibuja lleva capa: es la del DXF.
- Los recuentos de herrajes salen de `componentes()`, para que coincidan con lo que se ve.
- Los precios se cargan a mano. Nunca inventar ni proponer uno.
- Lo aproximado se explica en `docs/manual.md`, que es lo que lee la ayuda.
- Repositorio público: nunca datos reales, claves privadas ni nombres de clientes.

## Checklist
1. Subir `VERSION`, `APP_VERSION` (`js/nucleo.js`) y el `?v=` de `index.html`. Los tres coinciden.
2. Entrada en `CHANGELOG.md` y manual al día.
3. Probar: `node --check`, navegador automático (sin sesión y con sesión simulada), DXF en ezdxf y PDF a la vista.
4. Commit, push a `main`, fila en «Commits de cada versión» y verificar en Pages.

## Estilo
- Español rioplatense, claro y sin jerga. Fernando prefiere validar antes de cambiar algo que funciona.
