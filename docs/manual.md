# SInt · Manual

## Empezar
**Nuevo placard** pregunta por el hueco, las puertas, la baulera y el material, y propone una distribución. Después se cambia todo desde **Hueco** y **Diseño**.
- **Abrir el ejemplo** muestra un placard armado para probar. No se guarda hasta que lo cambies.
- Lo que diseñás se guarda solo. Con `Ctrl S` se guarda en el momento.
- Lo borrado pasa a la **Papelera** y se puede recuperar.

## Medir el hueco
Son ocho medidas, tomadas parado de frente al placard:
- **Ancho:** al frente, al medio y al fondo.
- **Altura:** a la izquierda y a la derecha, del piso al techo. Si hay baulera, incluila.
- **Profundidad:** a la izquierda, al medio y a la derecha, de la pared del fondo al borde del frente.
La estructura se calcula con la menor de cada grupo, así entra aunque las paredes no estén a escuadra. Si la diferencia pasa de 10 mm, sale un aviso.

## Puertas
- **Corredizas:** se indica cuántas hojas y cuánta profundidad ocupan los rieles. Esa profundidad se descuenta del interior.
- **Con bisagra:** se elige si la bisagra va en el marco o pared, o en el lateral del placard, el ángulo de apertura y la mano de cada hoja.
- Si la bisagra va en el lateral, la hoja abierta tapa un espesor. El **suplemento** corre los cajones para que salgan.
- **Medida de cada hoja (opcional):** si el placard ya tiene las puertas, cargá el alto y el ancho de una hoja; se toman todas iguales. Podés cargar uno solo: lo que queda vacío se calcula con el hueco. Las puertas propias de la baulera tienen los mismos campos.
- Con medida cargada, las corredizas se reparten de punta a punta y cambia lo que se superponen. Las de bisagra se dibujan juntas y centradas, o contra su bisagra si van en el lateral. Todas se apoyan abajo. Si no tapan el frente o no entran, sale un aviso.
- **Cortar también las puertas** las suma a la hoja de corte y a los materiales.

## Baulera
- Primero se indica cómo está la construcción: un solo hueco, o separado por una losa o estante de obra.
- Si es un solo hueco, se elige si la baulera queda **cerrada**, con un piso que la separa, o **comunicada** con el placard.
- Puede usar las mismas puertas del placard, tener las suyas (con bisagra, rebatibles o corredizas) o quedar a la vista.

## Material y color
Melamina, madera maciza, MDF enchapado, MDF para pintar, multilaminado fenólico u otro material. Los frentes y las puertas pueden llevar otro color.
- La **medida de la placa entera** define cuántas placas hacen falta. Cambia según la marca: confirmala con la carpintería.
- Los colores en pantalla son una guía. El tono final se elige con el muestrario.

## Diseñar arrastrando
- Arrastrá un elemento de la izquierda hasta la columna. También podés tocarlo y después tocar el dibujo.
- **División** separa columnas. **Estante fijo** va sobre soportes. **Estante con corredera** sale hacia afuera. **Cajón** es uno solo y **Cajonera** son varios con tapa. **Espacio para colgar** lleva el caño para perchas.
- Para mover algo, arrastralo. Las manijas naranjas cambian el alto de cajones y espacios para colgar.
- Arrastrá una división para cambiar los anchos. Se engancha al centro y al borde de las puertas.
- Todo se mueve de a 10 mm. Con `Shift`, de a 1 mm. Las flechas del teclado también mueven.
- Tocá una columna para igualar los anchos, repartir los estantes o vaciarla.

## Medir y cotas
- **Medir** toma dos puntos con el mouse, en 2D y en 3D, y se engancha a las esquinas. **Borrar medidas** las quita.
- **Cotas** muestra u oculta las medidas permanentes, que se actualizan mientras movés.

## Vista 3D y puertas
- Tocá una hoja o un cajón para abrirlo o cerrarlo. También hay controles para abrir todo de a poco.
- Lo que se toca se pinta de rojo y se indica qué choca con qué.
- En **Avisos** aparece lo que una puerta no deja abrir, aunque no lo pruebes en 3D.

## Vista explosiva
Separa las piezas y muestra con color el tapacanto, las correderas, las escuadras, los tornillos, los soportes, los caños y los tiradores, con cantidades. **Códigos** muestra u oculta el código de cada pieza. El mismo dibujo sale en el PDF y en el instructivo.

## Hoja de corte
- Acomoda las piezas en placas enteras con cortes de lado a lado, como trabaja la seccionadora.
- Tiene en cuenta el espesor de la sierra y el refilado de los bordes.
- Si el diseño tiene veta, las piezas no se giran.
- En rojo se ven los lados con tapacanto. Tocá una pieza para resaltarla en todas las placas.

## Tapacanto
Suma los bordes que quedan a la vista, por color y por pieza, en metros lineales. A eso le agrega el desperdicio, que se cambia en Hoja de corte. Con tapacanto de 1 o 2 mm, las medidas de corte ya salen descontadas.

## Valor de las placas y costo
- En **Hoja de corte** se carga a mano el valor de cada placa entera. Con eso calcula el costo de las placas.
- Si falta el valor de alguna, avisa y muestra un total parcial. Si no hay ninguno, no calcula costo y todo lo demás sale igual.
- El valor queda atado al color y al espesor: si los cambiás, hay que cargar el de la placa nueva.
- El costo no incluye tapacanto, herrajes ni mano de obra. No sale en el PDF para la carpintería.

## Armado
Escribe las instrucciones para el placard que diseñaste, con un dibujo por paso, las piezas, los herrajes y las alturas para marcar. Los códigos son los de la hoja de corte.

## Exportar
- **PDF para la carpintería:** despiece, tapacanto, placas y materiales.
- **PDF completo:** se eligen las partes.
- **AutoCAD:** archivos DXF en milímetros reales y por capas, juntos en un .zip: planos, corte, modelo 3D armado y modelo explosivo.
- **Despiece para optimizador:** CSV con largo, ancho, cantidad, veta y cantos.
- **Proyecto:** archivo `.sint.json` para guardar o pasar a otra persona.

## Cómo calcula
- **Ancho de la estructura:** el menor ancho, menos la luz con cada pared.
- **Profundidad útil:** la menor del hueco, menos la luz, el fondo y lo que ocupan las puertas.
- **Cajones:** 13 mm por lado para la corredera, y la corredera estándar más larga que entra.
- **Estantes:** la flecha es la de una viga apoyada en las puntas con carga repartida, 5·w·L⁴ / (384·E·I). Usa valores típicos de rigidez de cada material y avisa a partir de L/200. Es una estimación: no tiene en cuenta que el tablero cede con los años.
- **Tornillos y tacos:** se cuentan los que se ven en la vista explosiva y se suma 10 %.
- **Barniz o esmalte:** 2 manos en ambas caras, a 10 m² por litro.
Antes de cortar, controlá con la carpintería la medida de placa, el espesor real y el descuento del tapacanto.

## Cuenta, usuarios y permisos
- Se entra con el mismo usuario, contraseña y segundo factor de las otras apps.
- **Sin ingresar** se puede usar completa, pero los placares quedan solo en ese navegador. Después de ingresar, en **Cuenta**, se pueden subir a la empresa.
- Los módulos son **Diseño**, **Corte y materiales** y **Armado**. Sin Diseño se puede abrir y exportar, pero no cambiar.
- El titular o administrador de la empresa da de alta y de baja a su gente y reparte los módulos habilitados. Las empresas se manejan en la Consola master.
- Si dos personas cambian el mismo placard, la app avisa y deja elegir: nunca pisa los cambios sin preguntar.

## Teclas
`Ctrl Z` deshacer, `Ctrl Y` rehacer, `Ctrl D` duplicar, `Ctrl S` guardar, `Supr` quitar, `M` medir, `C` cotas, `2` vista de frente, `3` vista 3D, `F1` ayuda, `Esc` salir.
