# Registro de cambios · SInt

Cada versión indica qué cambió en la **app** y, cuando corresponda, en la **base de datos** (SQL de Supabase) y en el **servidor**.

**Numeración `MAYOR.MENOR.CORRECCIÓN`:** mayor, cambia la forma de trabajar. Menor, funciones nuevas. Corrección, arreglos.

## [1.1.0] · 2026-12-25
### Agregado
- Alto y ancho de las hojas, opcionales, para placares que ya tienen las puertas. También en las puertas propias de la baulera. Lo que queda vacío se calcula como antes.
- Avisos cuando las puertas cargadas no tapan el frente, no entran o dejan luz.
### Base de datos
- Sin cambios.
### Servidor
- Sin cambios.

## [1.0.0] · 2026-12-25
### Agregado
- Asistente para un placard nuevo: ocho medidas del hueco (tres anchos, dos alturas y tres profundidades), puertas, baulera, material y distribución sugerida.
- Editor de frente con arrastrar y soltar: divisiones, estantes fijos, estantes con corredera, cajones, cajoneras y espacios para colgar. Planta y corte lateral.
- Medición entre dos puntos en 2D y 3D, y cotas permanentes que se actualizan al mover.
- Vista 3D con puertas corredizas, con bisagra o rebatibles, y cajones que se abren. Marca en rojo lo que choca.
- Vista explosiva con piezas codificadas, tapacanto y herrajes.
- Hoja de corte en placas enteras, tapacanto en metros lineales, materiales y herrajes.
- Costo de las placas con el valor cargado a mano. Si falta, avisa y sigue con todo lo demás.
- Instructivo de armado paso a paso.
- Exportación a PDF, DXF (planos, corte, 3D armado y explosivo), CSV y proyecto.
- Ingreso con el usuario de las otras apps, o uso sin ingresar. Usuarios y módulos por empresa desde Cuenta.
- Manual con buscador.
### Seguridad
- Permisos desde la Consola master, segundo factor obligatorio y control también en la base.
### Base de datos
- Necesita `021_sint.sql` (`prevision-datos`). Punto de retorno: `2026-12-25-antes-de-sint`.
### Servidor
- Sin cambios.

## Commits de cada versión
| Versión | Commit |
|---|---|
| 1.1.0 | f4a6b33 |
| 1.0.0 | 666d94a |
