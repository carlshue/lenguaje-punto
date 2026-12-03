# CLAUDE.md — lenguaje •

## Contexto

Carlos (ingeniero de datos e IA, no matemático de formación) explora una idea propia: el **lenguaje •**. El mundo es una grilla donde cada celda tiene un • o está vacía, y todo lo demás son reglas *disposición de celdas ~> disposición de celdas*. Quiere definir sistemas (hormiga de Langton, máquinas de Turing, autómatas) en un mismo marco, medir su **mínima expresión** y no esconder información en las reglas.

Los antecedentes ya están hablados (Leibniz, Spencer-Brown *Laws of Form*, Lincos, autómatas celulares, complejidad de Kolmogorov, Busy Beaver, MarkovJunior). Conclusión honesta: el marco general no es nuevo, es reescritura de patrones en 2D. El valor está en preguntas concretas y medibles dentro de él. Sé crítico y sincero; Carlos lo pide.

## Convenciones

- Responde siempre en español.
- No crees archivos .md para documentar cambios; explícalos en el chat. (README.md y este archivo sí se mantienen.)
- Deja que Carlos compruebe por sí mismo que los cambios funcionan. Ejecuta las pruebas automáticas, pero no des por validado lo visual o de uso.
- Web sin dependencias: HTML + JS plano que funcione abriendo `index.html` también por `file://`, así que nada de módulos ES. Los datos generados se cargan como `<script>` que define un global (`PuntoGanadores`, `PuntoSistemas`...) y además exporta con `module.exports` para Node.
- Búsquedas en Python con numpy. numba, PyTorch o GPU solo si hacen falta de verdad (`motor_gpu.py` es opcional).
- Convención de la hormiga de Carlos: sobre blanco gira a la **izquierda**, invierte el píxel y avanza (espejo de la clásica).

## Cómo se ejecuta

- Editor: abrir `index.html`, o `python servidor.py 8765` → http://localhost:8765. El servidor no usa caché (para ver los ejemplos recién regenerados) y guarda los favoritos en `favoritos.json` vía `GET/POST /api/favoritos`. Sin servidor, los favoritos van a localStorage.
- `.claude/launch.json` lanza ese servidor (configuración `editor`).
- Despliegue en Railway: `Dockerfile` + `railway.json` (healthcheck `/salud`). Con `PORT` definido el servidor escucha en 0.0.0.0, solo sirve archivos públicos (no `busqueda/`, `test/` ni ocultos) y `/api/favoritos` es de solo lectura (cabecera `X-Favoritos: solo-lectura`, POST → 403) salvo `FAVORITOS_ESCRITURA=1`; el editor usa entonces localStorage con los favoritos del repo como semilla.
- Pruebas (Node, sin dependencias):
  - `node test/test.js`: hormigas contra la clásica paso a paso (autopista al ~10.000), cruz sin anclaje ambigua, Sierpinski = regla 90, conservación en gas y arena. Unos segundos.
  - `node test/autolocalizables.js [pasos] [pasos_unicidad]`: los 4 ganadores sin anclaje, 1 coincidencia por paso y trayectoria clásica. ~2 minutos; lánzalo en segundo plano.
  - `node test/logica.js`: códigos sin coma; tablas de verdad, semisumador y sumador completo con todas las entradas; ninguna coincidencia fuera de un componente real.
  - `node test/vida.js`: el Juego de la Vida generación a generación contra una implementación directa (toro y bordes), cañón de Gosper y púlsar. ~2 s.
  - `node test/turing.js [pasos_unicidad]`: la máquina universal con cada programa: 1 coincidencia por paso, misma cinta y cabezal que la simulación directa, para en HALT y deja el programa sin marcas. ~20 s.

## Estructura

- `index.html`, `style.css`, `app.js`: editor. Lienzo, barra con ◀ ▶ y selector de autómata, ★ favoritos, «ejecutar al cargar», velocidad en pasos/s (escala logarítmica 0,5–20.000), pestañas Galería / Reglas / Mundo / Ayuda, exportar/importar JSON (`formato: "punto-1"`), estado en localStorage.
  - Galería: categorías por prefijo de id (`hormiga*`/`auto*` → Hormigas, `logica-` → Puertas lógicas, `turing-` → Máquinas de Turing, `vida-` → Juego de la Vida, `ent-` → Entropía, `bb-` → Busy beaver, `multi-` → Órdenes, resto → Clásicos), filtro de texto y navegación con ← →.
  - Favoritos: instantánea completa (reglas + mundo inicial + modo) identificada por la clave de las reglas y el tamaño del mundo.
- `explicaciones.js` (`PuntoExplicaciones`, solo navegador): pestaña «Explicación» con el funcionamiento concreto de hormigas (`hormiga6`, cruz, sin red, autolocalizables), Vida y Turing (mínimas vía `ex.minima`, universal vía `ex.universal`). Dibuja las reglas, bloques y códigos reales del ejemplo; si cambian los datos generados, cambian solos.
- `engine.js`: motor, también desde Node.
  - Regla: `w, h`, `lhs[]` (0 cualquiera, 1 •, 2 vacío), `rhs[]` (0 no tocar, 1 poner •, 2 vaciar), `sym` (`none|rot|mirror|mirrorv|all`), `anchored`, `anchor` (centro de las simetrías y punto que debe caer en la red si está anclada).
  - Mundo: `w, h, wrap, cells (Uint8Array), lattice` (`none`, `rect` con px/py/ox/oy, `diag` con (x + m·y) mod n = k).
  - `step(world, variants, mode)` lee del estado anterior y escribe después. Modos: `seq`, `seq-rand`, `par-prio`, `par-skip`, `par-rand`.
  - `findMatches` busca candidatos partiendo de los • (la primera celda • de cada variante).
- `examples.js`: ejemplos a mano, `ruleFromCells(name, [[x,y,lhs,rhs],...], {anchor, sym, anchored})`, `reglasHormigaMinima`, `reglasSeparables`, `reglasBloques` (ganadores), y la conversión de `sistemas.js` / `sistemas_multi.js` en ejemplos.
- `logica.js` (`PuntoLogica`): puertas lógicas. Tipos de componente, códigos, `reglasLogica`, circuitos (`CIRCUITOS`), `evaluar` (referencia abstracta), `pintar`/`leer`, `mundoTablas`.
- `turing.js` (`PuntoTuring`): máquina de Turing universal. `DELTA` (tabla fija de la universal), `reglasUniversales()` (la compila a reglas •), `codificarPrograma`/`tira`/`pintar`/`leer`, `universalDirecta` (la universal sobre símbolos, rápida), `simular` (la máquina simulada, referencia) y `PROGRAMAS`. Tabla de un programa: `{ A: { 0: "1RB", 1: "1LB" }, ... }`; `H` para.
- `vida.js` (`PuntoVida`): Juego de la Vida. `reglasVida()`, `clases(k)`, `generacion` (referencia directa), `PATRONES`, `poner`, `sopa`.
- `examples.js` expone `ejemploTuring(programa)` y `leerPrograma(texto)`; el formulario de la pestaña Mundo los usa para cargar programas propios (id `turing-propio`).
- Datos generados (no editar a mano):
  - `ganadores.js` ← `busqueda/exportar.py`.
  - `sistemas.js` ← `busqueda/entropia/galeria.py` (45 sistemas de una regla, ids `ent-*` y `bb-*`).
  - `sistemas_multi.js` ← `busqueda/entropia/galeria_multi.py` (130 sistemas de varias reglas, ids `multi-*`).
  - `minimas.js` ← `busqueda/turing/exportar.js` (máquinas mínimas, ids `turing-min-*`).
  - `universal_minima.js` ← `busqueda/turing/universal_exportar.js` (la universal del editor).
  - `favoritos.json`: lo escribe el editor.
- `busqueda/` (autolocalización): `codigos.py` (modelo, comprobador exacto, familias, simetrías), `validar.py`, `fuerza_bruta.py`, `buscar.py` (F1/F2), `general.py`, `conservativas5.py`, `cribar.py`, `exportar.py`, `figuras.py` + `informe.py` → `informe_autolocalizacion.pdf`. Los JSON de resultados y `figs/` no se versionan.
- `busqueda/turing/`: mínima expresión de la MT. `minima.js` (búsqueda exhaustiva), `verificar.js` (compila y ejecuta en el motor), `tabla.js` (tabla completa → `resultados.json`, no versionado), `exportar.js` (→ `../../minimas.js`).
- `busqueda/hormiga/`: hormiga con red y mínimo de reglas (`minima.js`) y hormiga sin red (`sin_red.py` F1, `sin_red2.py` F2, `separable.js` verificación en el motor).
- `busqueda/entropia/`: exploración de sistemas por entropía.
  - `reglas.py`: reglas de hasta 3×3, simetrías y forma canónica (quita escrituras nulas, normaliza por traslación, mínimo sobre las 8 transformaciones).
  - `motor.py`: simulador por lotes en `par-skip` sobre toros 64×64 empaquetados en bits (una fila = un uint64). `motor_gpu.py`: lo mismo con PyTorch.
  - `contraste.py`, `contraste_multi.py`: comparan el simulador con `engine.js` (deben coincidir celda a celda).
  - `explorar.py` (una regla: `exhaustivo` hasta 2×3, `muestreo MINUTOS` en 3×3) → `sistemas.sqlite`. `explorar_multi.py MINUTOS` (2–16 reglas 3×3) → `multi.sqlite`. Las bases no se versionan.
  - `analizar.py`, `cifras.py`: grupos y rasgos. `galeria.py`, `galeria_multi.py`: exportan al editor. `figuras.py`: figuras en `figs/`.

## Resultados

### Hormiga de Langton con red (anclada)

| Codificación | Celdas/bloque | Conserva • | Sin anclaje |
|---|---|---|---|
| Bloque 3×2 (`hormiga6`) | 6 | sí | ambigua |
| Cruz, red (x+2y) mod 5 = 0 (`hormigaCruz`) | 5 | no | ambigua |
| Cruz con 8 reglas de 3 celdas (`hormigaMinima`) | 5 | no | — |

- Con la hormiga como un único • y un • de píxel, 5 celdas es el mínimo, y 6 si además se conservan los •.
- Sin anclaje, el • de píxel de un bloque vecino se lee como la hormiga de un bloque falso desplazado. Dónde empieza cada bloque es información externa a los •.
- `hormigaMinima`: 8 reglas (4 direcciones × 2 colores) es el mínimo contando variantes; cada una mira solo 3 celdas porque hay una sola hormiga.

### Autolocalización (hecha; detalle en `informe_autolocalizacion.pdf`)

LHS = bloque actual + bloque destino completos, 16 reglas. Mínimo de celdas por bloque:

| Familia | Anclada | Sin anclaje | Anclada, conserva | Sin anclaje, conserva |
|---|---|---|---|---|
| General (10 patrones cualesquiera) | 4 | **4** (1×4, 4×1, 2×2) | 5 | **5** (1×5, 5×1, cruz) |
| F1 (hormiga = un •) | 5 (cruz) | **6** (1×6, 2×3, 3×2, 6×1) | 6 | **7** (solo 1×7/7×1) |

- 4 es la cota de información (10 estados); conservar con 4 es imposible por conteo (C(4,2) = 6 < 8 hormigas).
- En la familia general autolocalizarse sale gratis; en F1 cuesta +1 (un • fijo de marca, una «coma» literal) y conservar otro +1, y no comparten celdas.
- Muchas soluciones: ~2 % de las asignaciones al azar en 1×4, ~18 % en 1×5. El bloque destino hace casi todo el trabajo.
- Conservativas de 5 de mínima densidad: 2 • en cada bloque. En 1×5 hay 8! soluciones y todas usan los mismos bloques sin hormiga, que hacen de comas.
- Ganadores en el editor: `auto4`, `auto5c`, `auto6f1`, `auto7f1c`.
- **Crítica pendiente**: se minimizó el tamaño del bloque, no el de las reglas. 16 reglas de 2n celdas sin «cualquiera» son mucho más largas que la cruz anclada con 2 reglas y simetría. La versión honesta de «mínima expresión» es minimizar celdas especificadas en las reglas.

### Hormiga sin red (`busqueda/hormiga/`, ejemplo `hormigaSinRed`)

- El mundo empieza vacío y nada está anclado. (a) El vacío es la red: el bloque blanco sin hormiga es todo vacío, y la hormiga deja la estructura al pasar. (b) La red crece delante con un • de marca y 4 reglas de crecimiento.
- Con la hormiga como un único • es imposible: un • aislado en el vacío encaja igual en las 4 direcciones. Hace falta un código de varios • por dirección (familia separable, bloque 1×6 en el ejemplo).

### Entropía de sistemas de una y de varias reglas (`busqueda/entropia/`)

- Medida: H3 = entropía de Shannon de los patrones 3×3 en el toro, en bits por celda (0 orden, 1 ruido); también compresión con zlib. Puntos de control en los pasos 0, 1, 2, 4, 8, 16, 32, 64, 96 y 128. Tres condiciones iniciales: `sopa` (ruido al 50 %), `mancha` (8×8 en el centro) y `punto` (un solo •).
- Grupos: nivel inicial → final (`baja` < 0,2 ≤ `media` < 0,7 ≤ `alta`) y comportamiento (`inerte`, `muere`, `se llena`, `se congela`, `se desplaza`, `oscila`, `sigue activo`).
- Varias reglas: cada regla es productiva (P, pone más • de los que lee), consumidora (C) o movedora (M), con conteo **literal** de • (definición de Carlos). Módulo = |m|, carga = n_lhs + n_rhs. También se calcula el balance real y las escrituras «ciegas» sobre «cualquiera».
- En el editor: representantes por grupo (las reglas más cortas, desempatando por mayor cambio de entropía), busy beaver por tamaño (la regla que más entropía deja) y 130 sistemas multi. Carlos ha marcado 9 favoritos, casi todos C+M o P+C+M con simetría.
- **Aviso**: no hay informe versionado de esta parte (`cifras.py` menciona un `informe.py` que no está en el repo), y las bases `.sqlite` no se versionan. Las cifras globales solo se recuperan relanzando `explorar.py` / `explorar_multi.py`. Las descripciones de `sistemas*.js` sí guardan las curvas de cada ejemplo.

### Puertas lógicas (`logica.js`)

- Señales en doble raíl (• en la 1.ª celda = 0, en la 2.ª = 1) por carriles de W = 6 celdas. Con un solo raíl NOT es imposible, porque el 0 sería vacío y nada lo dispara.
- Circuito = pila de etapas: filas pares, señales; impares, códigos de componente (1 carril: PASO, NOT; 2 carriles: AND, OR, XOR, NAND, NOR, XNOR, COPIA, CRUCE, DER, IZQ). Una regla por combinación de entradas: borra las entradas y escribe las salidas. Modo `par-skip`.
- Autolocalización demostrada, sin anclaje. Todo código es «11» + carga sin «11» que empieza por 0 + «0»: en vertical solo encaja sobre filas de código (las de señales nunca tienen «11»), y en horizontal es un código sin coma. W = 6 es lo mínimo con este esquema para 2 tipos de 1 carril y 10 de 2: con W = 3 o 4 solo cabe un código de 1 carril, y con W = 5 solo 5 de 2 carriles. (Una búsqueda general de códigos sin coma tampoco encontró dos códigos de 1 carril con W = 3.)
- Circuitos: semisumador (3 etapas) y sumador completo (2 semisumadores + OR, 11 etapas).

### Máquina de Turing universal (`turing.js`)

- Lo que Carlos quería: **un solo juego de reglas** que ejecuta cualquier programa; el programa está en los •. No hay que generar reglas por máquina.
- Es una máquina de Turing fija de 24 estados sobre un alfabeto de 18 símbolos (`#`, `B`, `B*`, `B'`, `W0`, `W1`, `W0*`, `W1*`, `L`, `R`, `N`, `N*`, `S`, `$`, `T0`, `T1`, `T0*`, `T1*`), compilada a • con columnas de 12 celdas: marca, símbolo (5 bits), estado (5 bits), marca.
- Tira: `#`, un bloque por estado del programa (`B` + transición con 0 + `S` + transición con 1; cada transición = `W0|W1`, `L|R` y k veces `N` = estado siguiente en unario, 0 = parar), `$` y la cinta simulada (`T0`/`T1`, con `*` en el cabezal).
- Estado actual = bloque marcado `B*`. Para pasar al estado k cuenta: por cada `N` de la transición marca un bloque más desde la izquierda (`B'` = ya contado, `B*` = candidato).
- 95 reglas: los grupos de símbolos con la misma acción se cubren con «cubos» de bits (comodines sobre los códigos libres). Exactamente 1 coincidencia por paso, demostrado igual que antes (marcas arriba y abajo, casillas de 1 columna).
- Coste: el programa ocupa 2 + Σ por estado (6 + k0 + k1) columnas, con k0 y k1 los números de los estados siguientes; un paso simulado cuesta O(largo de la tira × estado siguiente) pasos universales. BB(4): 107 pasos simulados = 36.951 pasos universales.
- Universal en el sentido de que ejecuta cualquier máquina de 2 símbolos con cualquier número de estados; la cinta es finita (la que quepa en el mundo).

### Universal mínima (`busqueda/turing/universal_*.js`, hecha)

- La misma tabla de la universal (`turing.js`, `DELTA`), compilada con el esquema mínimo: columna = 5 filas de símbolo + filas de estado; `T0` = código 0 (cinta en blanco = vacío, infinita a la derecha); al pasar a HALT el cabezal desaparece (23 estados con código).
- `universal_min.js`: una regla por (estado, cubo de símbolos con la misma acción; cubos disjuntos para que nunca encajen 2 reglas); Si mínimo exacto como conjunto de impacto mínimo contra todas las columnas legales (y, sin anclaje, todas sus versiones desplazadas en vertical); los pares (estado, símbolo) sin transición son comodín. Asignación de códigos por recocido simulado.
- Resultados (verificados en el motor con los 4 programas, `universal_verificar.js`):

| Versión | Filas por casilla | Reglas | Celdas especificadas |
|---|---|---|---|
| Primera (marcas, `turing.js`) | 12 | 95 | 2185 |
| Mínima anclada | 10 | 64 | 685 |
| Mínima sin anclaje (en el editor) | 12 (2 de estado encima del símbolo, 5 debajo) | 65 | 924 |

- Sin anclaje con 10 u 11 filas es imposible (siempre queda alguna regla sin Si válido); con 12 hace falta repartir el estado a los dos lados del símbolo: hace de marca arriba y abajo.
- El coste está repartido entre los 23 estados; la mitad se la lleva el contador del estado siguiente (CL, SK, CL2, FN, CN, UN, CL3, CU, C0, CS). Bajar más exige rediseñar la máquina, no compilarla mejor.
- `universal_exportar.js` → `../../universal_minima.js` (lo usan los ejemplos `turing-*` y el formulario de programas propios). Prueba en `test/turing.js`.

### Juego de la Vida (`vida.js`)

- Hecho con el sistema de reglas tal cual (Carlos lo exigió: no se toca el motor). 26 reglas 3×3, `sym: "all"`, 135 variantes, modo `par-prio`.
- Nace: centro vacío + exactamente 3 vecinos (10 clases salvo D4, 56 vecindarios). Soledad: centro • + 0 o 1 vecinos (3 clases, 9 vecindarios). Exceso: centro • + 4 vecinos • y el resto «cualquiera» (13 clases, 70 cuartetos). Sobrevivir no necesita regla.
- «Exceso» solapa: una celda con 5 vecinos encaja en 5 cuartetos. Escriben lo mismo, así que `par-prio` da el resultado exacto; `par-skip` no sirve.
- Sin toro, las celdas del borde no cambian (su ventana 3×3 se sale y no encaja). La referencia de la prueba usa la misma convención.
- Comprobado generación a generación contra Conway directo: sopas en toro y con bordes (300 generaciones), planeador, púlsar (periodo 3) y cañón de Gosper (+5 células cada 30 generaciones).

### Mínima expresión de la máquina de Turing (`busqueda/turing/`, hecha)

- Compilación directa, una regla por transición. Casilla = columna de h celdas: una fila de símbolo (vacía = 0, así la cinta en blanco es el mundo vacío y es infinita gratis) y h-1 filas de estado (vacío = sin cabezal). Parar = el cabezal desaparece.
- Métrica: celdas especificadas = celdas del Si que no son «cualquiera» + celdas del Entonces que escriben.
- Búsqueda exhaustiva (`minima.js`): todas las filas de símbolo, todos los conjuntos de códigos, el Si mínimo de cada regla (incluidas filas vacías de la vecina) y el mejor reparto de códigos. Corrección exacta: a desplazamiento vertical 0 solo encaja la columna del cabezal en (q, s); a k ≠ 0 ninguna pareja de columnas legales. Verificado en el motor (`verificar.js`, `tabla.js`).

| Máquina | Anclada (h = cota ⌈log2(2(n+1))⌉) | Sin anclaje, h mín. | h+1 | h+2 | Versión antigua con marcas | Cota de información de la tabla |
|---|---|---|---|---|---|---|
| BB(2) | 17 celdas, h = 3 | 35, h = 4 | 27, h = 5 | 26, h = 6 | 55, h = 5 | 14,3 bits |
| BB(3) | 34, h = 3 | 49, h = 5 | 42, h = 6 | | 84, h = 6 | 24 bits |
| BB(4) | 46, h = 4 | 77, h = 5 | 68, h = 6 | | 114, h = 6 | 34,6 bits |

- **Con la altura teórica mínima, ninguna codificación se autolocaliza** (demostrado por exhaustividad para las tres). Al contrario que la hormiga, aquí autolocalizarse cuesta: +1 fila (BB2, BB4) o +2 (BB3), y ~1,5-2× celdas de reglas. Motivo: en la hormiga la regla veía el bloque destino completo; aquí la vecina es cinta en blanco (vacío), no aporta contexto, y fuera de la tira todo está vacío. La búsqueda redescubre una «marca»: una fila de estado encendida en todos los códigos de cabezal.
- Más filas → menos celdas de reglas, con rendimientos decrecientes (BB2: 35 → 27 → 26).
- Las filas vacías de la vecina nunca ayudan en los óptimos.
- Contra la cota de información (bits de la tabla): BB4 anclada 46 celdas vs 34,6 bits. Ojo: una celda no es un bit (el Si tiene 3 valores y su posición también informa).
- La universal, para comparar: ver la sección siguiente (924 celdas fijas sin anclaje + programa, BB4: 43 columnas × 12).
- En el editor: `minimas.js` (de `exportar.js`), ids `turing-min-*`; prueba en `test/turing.js`.

## Ideas abiertas

- Reglas mínimas: permitir «cualquiera» y minimizar celdas especificadas manteniendo la no ambigüedad. Probablemente ahí sí cuesta no anclar.
- LHS de un solo bloque (análogo directo de los códigos sin coma).
- Teoría: Golomb, Gordon y Welch; sincronización de bloques en autómatas celulares.
- Otros sistemas: regla 110. Vida: ¿cuántas celdas especificadas como mínimo? ¿Se puede sin modo paralelo (con reglas secuenciales y fases)? ¿Y una versión conservativa?
- Lógica: medir el coste por puerta (celdas por regla, reglas por puerta), y cablear sin etapas de PASO (hoy cada señal necesita un componente en cada etapa).
- Mínima MT: ¿se baja la cota con códigos no separables, varias reglas por transición o una vecina con contexto (p. ej. cinta con marca)? ¿Cuánto cuesta la universal con este esquema y programa en binario?
- Universal: reducir reglas y estados (¿cuál es la universal más pequeña en celdas • totales?), cinta que crece sola, más de 2 símbolos, y que la universal se ejecute a sí misma.
- Teselados no rectangulares (el comprobador ya acepta cualquier prototesela con red).
- Estudiar los favoritos de entropía: qué rasgos comparten.
- Editor: aviso cuando una regla encaja en más de un sitio en modo secuencial.
