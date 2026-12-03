/*
 * Explicaciones del funcionamiento concreto de algunos ejemplos (pestaña «Explicación»).
 * Se generan a partir de las reglas, bloques y códigos reales de cada ejemplo: si cambian los datos generados,
 * los dibujos de aquí cambian con ellos.
 */
(function (global) {
  "use strict";
  const P = global.Punto;
  const VIDA = global.PuntoVida, TURING = global.PuntoTuring;
  const { ANY, DOT, EMPTY } = P;

  // ---------- Dibujos ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const CLS_SI = { [ANY]: "", [DOT]: "dot", [EMPTY]: "emp" };
  const CLS_ENT = { 0: "keep", [DOT]: "dot", [EMPTY]: "emp" };

  /** Rejilla de celdas: cls(x, y) → clase («dot», «emp», «keep», «» = cualquiera); txt(x, y) → etiqueta opcional. */
  function rejilla(w, h, cls, txt, extra = "") {
    let s = `<div class="mini ver ${extra}" style="grid-template-columns:repeat(${w},auto)">`;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = txt ? txt(x, y) : "";
      s += `<span class="c ${cls(x, y)}">${t ? esc(t) : ""}</span>`;
    }
    return s + "</div>";
  }
  /** Una regla como «Si → Entonces», tal cual la ve el motor. */
  function regla(r, opts = {}) {
    const ancla = (x, y) => r.anchor && r.anchor[0] === x && r.anchor[1] === y && opts.ancla ? " anchor" : "";
    const si = rejilla(r.w, r.h, (x, y) => CLS_SI[r.lhs[y * r.w + x]] + ancla(x, y));
    const ent = rejilla(r.w, r.h, (x, y) => CLS_ENT[r.rhs[y * r.w + x]]);
    const nombre = opts.nombre === false ? "" : `<div class="xnom">${esc(r.name)}</div>`;
    return `<figure class="xregla">${nombre}<div class="xpar"><div><div class="lab">Si</div>${si}</div>` +
      `<span class="arrow">→</span><div><div class="lab">Entonces</div>${ent}</div></div></figure>`;
  }
  const reglas = (rs, opts) => `<div class="xreglas">${rs.map(r => regla(r, opts)).join("")}</div>`;
  const especificadas = r => r.lhs.filter(v => v !== ANY).length + r.rhs.filter(v => v !== 0).length;
  const leyenda = `<p class="xley"><span class="k dot"></span> • &nbsp; <span class="k emp"></span> vacío &nbsp;
    <span class="k"></span> cualquiera (en «Si») &nbsp; <span class="k keep"></span> no tocar (en «Entonces») &nbsp;
    <span class="k anchor"></span> ancla</p>`;
  const sec = (titulo, cuerpo) => `<h3>${titulo}</h3>${cuerpo}`;
  const fig = (contenido, pie) => `<figure class="xfig">${contenido}${pie ? `<figcaption>${pie}</figcaption>` : ""}</figure>`;

  // ---------- Hormiga de 6 celdas ----------
  function hormiga6(ex) {
    const rs = ex.rules();
    const etiquetas = [["←", "↑", "B"], ["↓", "→", "N"]];
    const bloque = rejilla(3, 2, (x, y) => x === 2 ? "lbl px" : "lbl", (x, y) => etiquetas[y][x]);
    const ejemplo = (pix, d) => rejilla(3, 2, (x, y) => {
      const slot = { "0,0": "←", "1,0": "↑", "0,1": "↓", "1,1": "→" }[x + "," + y];
      if (x === 2) return (pix === "blanco" ? y === 0 : y === 1) ? "dot" : "emp";
      return slot === d ? "dot" : "emp";
    });
    const r0 = rs[0];
    return [
      sec("El bloque: 3×2 celdas por píxel", `
        <div class="xfila">${fig(bloque, "Ranuras de la hormiga (izquierda) y píxel (derecha: B = blanco, N = negro)")}
        ${fig(ejemplo("blanco", null), "Píxel blanco, sin hormiga")}
        ${fig(ejemplo("negro", "↑"), "Píxel negro, hormiga mirando ↑")}</div>
        <p>Cada píxel de la hormiga de Langton es un bloque de 3×2. La columna derecha es el píxel: un • arriba es
        <b>blanco</b> y un • abajo es <b>negro</b>, así que todo bloque tiene exactamente un • de píxel. La hormiga es un
        único • en una de las 4 celdas de la izquierda, y <b>la celda en la que está es su orientación</b>. No hay ningún
        otro sitio donde guardar la dirección: está en la geometría.</p>`),
      sec("Una regla, celda a celda", `
        ${regla(r0, { ancla: true })}
        <p>«${esc(r0.name)}». La ventana mide ${r0.w}×${r0.h}: el bloque de la hormiga a la derecha y, 3 columnas a la
        izquierda, la ranura del bloque vecino al que va a saltar.</p>
        <ul>
          <li><b>Si</b>: la hormiga está en ↑ y las otras 3 ranuras están vacías; el píxel es blanco (• arriba, vacío abajo);
            la ranura de llegada en el bloque vecino está vacía.</li>
          <li><b>Entonces</b>: se borra la hormiga; el • del píxel baja (blanco → negro); aparece un • en la ranura ←
            del bloque de la izquierda: la hormiga ha girado a la izquierda y ha avanzado.</li>
        </ul>
        <p>Se borran 2 • y se ponen 2: por eso el contador de • no cambia nunca. Cada regla especifica
        ${especificadas(r0)} celdas.</p>`),
      sec(`Las ${rs.length} reglas`, `${leyenda}${reglas(rs, { ancla: true })}
        <p>4 orientaciones × 2 colores. Sobre blanco gira a la izquierda y sobre negro a la derecha (la convención de
        este proyecto, espejo de la clásica). Ninguna regla puede cubrir dos casos, porque el giro y el salto dependen de
        la orientación y del color.</p>`),
      sec("Por qué está anclada", `
        <p>El ancla (contorno rosa) es la ranura ← del bloque. «Anclada» significa que la regla solo se prueba en
        posiciones donde esa celda cae en la red 3×2 del mundo (x múltiplo de 3, y par). Las reglas solo especifican
        ${r0.lhs.filter(v => v !== ANY).length} celdas del «Si»: en un mundo lleno de bloques, una ventana desplazada puede ver
        exactamente esa misma disposición mezclando trozos de bloques vecinos. Sin la red, la regla no sabe dónde empieza
        un bloque.</p>
        <p><b>Pruébalo</b>: activa «Ver coincidencias», deja correr unos cientos de pasos y desmarca «anclada» en las reglas.
        Aparecen coincidencias que no son la hormiga.</p>`),
      sec("Qué mirar", `<ul>
        <li>Velocidad al máximo: unos 10.000 pasos de aparente caos y después la «autopista», un ciclo de 104 pasos que se
          repite desplazándose en diagonal.</li>
        <li>En rosa, las celdas que escribió el último paso: siempre 4 (dos que se apagan y dos que se encienden).</li></ul>`),
    ].join("");
  }

  // ---------- Hormiga en cruz ----------
  function hormigaCruz(ex) {
    const rs = ex.rules(), minima = ex.id === "hormigaMinima";
    const cruz = rejilla(3, 3, (x, y) => (x === 1 || y === 1) ? (x === 1 && y === 1 ? "lbl px" : "lbl") : "hueco",
      (x, y) => ({ "1,0": "↑", "0,1": "←", "2,1": "→", "1,2": "↓", "1,1": "P" })[x + "," + y] || "");
    // Teselado: 9×7 celdas coloreadas por cruz
    const W = 10, H = 8, cls = (x, y) => {
      for (const [dx, dy] of [[0, 0], [0, -1], [0, 1], [-1, 0], [1, 0]]) {
        const cx = x + dx, cy = y + dy;
        if ((((cx + 2 * cy) % 5) + 5) % 5 === 0) return dx === 0 && dy === 0 ? "centro t" + (((cx + 7 * cy) % 3 + 3) % 3) : "t" + (((cx + 7 * cy) % 3 + 3) % 3);
      }
      return "";
    };
    const r0 = rs[0];
    const cuerpo = minima ? `
        <p>Cada regla mira <b>solo 3 celdas</b>: el centro (el color), el brazo donde está la hormiga y el brazo de llegada
        de la cruz vecina. No comprueba que los otros brazos estén vacíos: como en el mundo hay una sola hormiga, no
        pueden tener nada. Ese conocimiento externo («solo hay una») es lo que permite reglas tan cortas.</p>
        <p>8 reglas = 4 orientaciones × 2 colores, sin simetría: es el mínimo si cada variante cuenta como una regla.</p>`
      : `
        <p>Solo hay 2 reglas escritas (una por color) con la hormiga mirando ↑; la simetría «rotación» genera las otras 3
        orientaciones de cada una: 8 variantes.</p>
        <ul><li><b>Si</b>: centro (color), los 4 brazos (hormiga en ↑, el resto vacíos) y el brazo de llegada de la cruz vecina vacío.</li>
        <li><b>Entonces</b>: se invierte el centro, se borra la hormiga y se pone un • en el brazo de la cruz vecina que apunta a la
        nueva dirección.</li></ul>
        <p>No conserva los •: pasar de blanco a negro enciende el centro sin apagar nada a cambio.</p>`;
    return [
      sec("La cruz: 5 celdas por píxel", `
        <div class="xfila">${fig(cruz, "P = píxel (• = negro). La hormiga es un • en un brazo")}
        ${fig(rejilla(W, H, cls), "Las cruces teselan el plano: centros en (x + 2y) mod 5 = 0")}</div>
        <p>El centro de cada cruz es el píxel y los 4 brazos son las ranuras de la hormiga. Las cruces encajan sin huecos:
        1 de cada 5 celdas es un centro, justo las que cumplen (x + 2y) mod 5 = 0. Desde un centro, el de la cruz de la
        derecha está en (+2, −1), el de abajo en (+1, +2), el de la izquierda en (−2, +1) y el de arriba en (−1, −2).</p>`),
      sec("Las reglas", `${leyenda}${reglas(rs, { ancla: true })}${cuerpo}`),
      sec("Por qué necesita la red", `
        <p>El ancla es el centro de la cruz, y la regla solo se prueba donde el ancla cumple (x + 2y) mod 5 = 0. Sin esa
        condición, una hormiga sola en el mundo vacío es un • aislado: la regla lo puede leer como «hormiga en el brazo ↑»
        de una cruz centrada debajo, o en el brazo ← de una centrada a su derecha… Encaja en las 4 rotaciones a la vez.
        Dónde está cada centro es información que pone la red, no los •.</p>
        <p><b>Pruébalo</b>: activa «Ver coincidencias» y desmarca «anclada»${minima ? " en una regla" : ""}.</p>`),
    ].join("");
  }

  // ---------- Hormigas autolocalizables (bloques de la búsqueda) ----------
  function hormigaBloques(ex) {
    const g = ex.bloques, rs = ex.rules(), n = g.cells.length;
    const xs = g.cells.map(c => c[0]), ys = g.cells.map(c => c[1]);
    const w = Math.max(...xs) + 1, h = Math.max(...ys) + 1;
    const pinta = pat => rejilla(w, h, (x, y) => {
      const k = g.cells.findIndex(c => c[0] === x && c[1] === y);
      return k < 0 ? "hueco" : ((pat >> k) & 1 ? "dot" : "emp");
    });
    const nombres = ["sin hormiga", "↑", "←", "↓", "→"];
    const estados = [0, 1].map(c => `<div class="xfila">${nombres.map((nm, i) =>
      fig(pinta(g.pats[5 * c + i]), `${c ? "negro" : "blanco"} ${nm}`)).join("")}</div>`).join("");
    const r0 = rs[0];
    return [
      sec(`Los 10 estados de un bloque de ${n} celdas`, `${estados}
        <p>Un bloque puede estar en 10 estados: blanco o negro, y sin hormiga o con la hormiga en una de 4 direcciones.
        Con ${n} celdas hay ${2 ** n} disposiciones posibles; la búsqueda eligió estas 10${n === 4 ? " (4 celdas es el mínimo: 3 bits solo dan 8)" : ""}.</p>`),
      sec("Cómo se mueve sin red", `
        ${regla(r0)}
        <p>Las ${rs.length} reglas no están ancladas. Cada «Si» contiene <b>el bloque actual completo y el bloque destino
        completo</b> (${2 * n} celdas): 4 orientaciones × 2 colores del bloque actual × 2 colores del destino. El «Entonces»
        cambia el bloque actual al color contrario sin hormiga y pone la hormiga con su nueva dirección en el destino.</p>
        <p>La gracia está en los códigos: la búsqueda comprobó que, en cualquier mundo legal, ninguna ventana desplazada
        reproduce el par «bloque con hormiga + bloque destino». Por eso cada paso hay exactamente <b>1 coincidencia</b>
        sin decirle a la regla dónde están los bloques.</p>
        <p><b>Pruébalo</b>: activa «Ver coincidencias»; siempre verás un único recuadro.</p>`),
      sec(`Las ${rs.length} reglas`, `${leyenda}${reglas(rs)}`),
    ].join("");
  }

  function hormigaSinRed(ex) {
    const rs = ex.rules();
    return [
      sec("Bloques de 1×6 sobre el vacío", `
        <p>Cada bloque es una columna de 6 celdas: arriba el píxel (• = negro) y debajo 5 celdas con un código de varios •
        para cada dirección de la hormiga. Un bloque blanco sin hormiga es <b>todo vacío</b>, así que el mundo vacío ya es
        una red de bloques blancos y la hormiga va dejando la estructura al pasar.</p>
        <p>Con la hormiga como un único • sería imposible: un • aislado en el vacío encaja igual en las 4 direcciones. Por eso
        cada dirección tiene una forma distinta de varios •.</p>`),
      sec(`Las ${rs.length} reglas`, `${leyenda}${reglas(rs)}
        <p>Cada «Si» lee el bloque de la hormiga completo y la zona de hormiga del bloque destino (vacía). El «Entonces»
        invierte el píxel, borra el código y escribe el código de la nueva dirección en el destino.</p>`),
    ].join("");
  }

  // ---------- Juego de la Vida ----------
  function vida() {
    const rs = VIDA.reglasVida();
    const nace = rs.filter(r => /^nace/.test(r.name)), sol = rs.filter(r => /soledad/.test(r.name)), exc = rs.filter(r => /exceso/.test(r.name));
    const mini = r => regla(r, { nombre: false });
    return [
      sec("Contar vecinos sin números", `
        <p>Conway dice: una celda vacía con exactamente 3 vecinos nace; una viva con 2 o 3 sobrevive y con cualquier otro
        número muere. Pero en el lenguaje • no hay contadores: una regla es un dibujo 3×3. Así que «tener 3 vecinos» se
        escribe como <b>todos los dibujos</b> con 3 • entre los 8 vecinos y los otros 5 vacíos.</p>
        <p>Hay C(8,3) = 56 dibujos así, pero muchos son el mismo girado o reflejado. Con la simetría «todas» (rotaciones y
        espejos) basta con escribir uno de cada forma: ${nace.length} reglas. Lo mismo para las demás.</p>`),
      sec(`Nace: ${nace.length} reglas`, `${leyenda}<div class="xreglas">${nace.map(mini).join("")}</div>
        <p>Centro vacío y los 8 vecinos especificados (3 • y 5 vacíos). Si hubiera un cuarto •, la regla ya no encaja: el
        «exactamente» lo dan las celdas vacías.</p>`),
      sec(`Muere por soledad: ${sol.length} reglas`, `<div class="xreglas">${sol.map(mini).join("")}</div>
        <p>Centro • con 0 vecinos (1 forma) o con 1 (2 formas: en lado o en esquina).</p>`),
      sec(`Muere por exceso: ${exc.length} reglas`, `<div class="xreglas">${exc.map(mini).join("")}</div>
        <p>Aquí está el truco: solo se especifican el centro y <b>4 vecinos •</b>; los otros 4 son «cualquiera». Así una
        regla cubre «4 o más» de golpe. Las 13 son las formas de elegir 4 de 8 vecinos salvo giros y espejos (70 cuartetos en
        total).</p>`),
      sec("Sobrevivir no necesita regla", `
        <p>Una celda viva con 2 o 3 vecinos no encaja en «soledad» (pide 0 o 1) ni en «exceso» (pide 4 •). Ninguna regla la
        toca, así que se queda como está. Lo que no cambia no hay que escribirlo.</p>`),
      sec("Por qué modo paralelo «gana la primera»", `
        <ul><li><b>Paralelo</b>: todas las reglas leen la generación anterior y escriben a la vez, que es justo como funciona
          Conway. En secuencial, cada nacimiento cambiaría el recuento de las celdas de al lado dentro de la misma generación.</li>
        <li><b>Gana la primera</b>: una celda con 5 vecinos encaja en 5 cuartetos distintos de «exceso». Todos escriben lo mismo
          (vaciar), así que da igual cuál gane. En «descarta conflictos» se anularían entre sí y la celda no moriría.</li>
        <li>Sin toro, las celdas del borde nunca cambian: su ventana 3×3 se sale del mundo y no encaja ninguna regla.</li></ul>
        <p><b>Pruébalo</b>: con «Ver coincidencias», cada recuadro 3×3 es una celda que va a cambiar en la siguiente generación.</p>`),
    ].join("");
  }

  /** «Para en N pasos y deja K unos», simulando la tabla desde la cinta en blanco. */
  function resumen(tabla) {
    if (!TURING) return "";
    try {
      const r = TURING.simular(tabla, { largo: 200, cabeza: 100 });
      if (r.estado !== "H") return "";
      const unos = [...r.cinta].filter(c => c === "1").length;
      return ` Desde la cinta en blanco, esta máquina para en <b>${r.pasos} pasos</b> y deja <b>${unos} unos</b>.`;
    } catch (e) { return ""; }
  }

  // ---------- Máquina de Turing mínima (una regla por transición) ----------
  function turingMinima(ex) {
    const m = ex.minima, rs = ex.rules(), h = m.h, fs = m.filaSimbolo;
    const cod = Object.entries(m.codigos);       // código como texto de arriba abajo
    const marca = [...Array(h).keys()].filter(y => y !== fs && cod.every(([, c]) => c[y] === "1"));
    const col = (c, s) => rejilla(1, h, (x, y) => y === fs ? (s ? "dot sym" : "emp sym") : (c[y] === "1" ? "dot" : "emp"));
    const esquema = rejilla(1, h, (x, y) => y === fs ? "lbl px" : "lbl", (x, y) => y === fs ? "s" : "q");
    const columnas = [fig(esquema, "s = símbolo, q = estado"), fig(col("0".repeat(h), 0), "cinta 0, sin cabezal"),
      fig(col("0".repeat(h), 1), "cinta 1, sin cabezal"),
      ...cod.map(([q, c]) => fig(col(c, 0), `cabezal en ${q}, lee 0`))].join("");
    const r0 = rs[0];
    const tabla = Object.entries(m.tabla).map(([q, t]) => `${q}: ${t[0] || "-"} ${t[1] || "-"}`).join("\n");
    return [
      sec(`Una casilla = una columna de ${h} celdas`, `<div class="xfila">${columnas}</div>
        <p>La fila ${fs + 1} (contando desde arriba) es el símbolo de la casilla: • = 1, vacío = 0. Las demás filas guardan el
        estado del cabezal con un código; todo vacío = el cabezal no está aquí. Como una casilla con 0 y sin cabezal es una
        columna vacía, <b>la cinta en blanco es el mundo vacío</b> y es infinita sin coste.</p>
        ${marca.length && !m.anclada ? `<p>Fíjate en la fila ${marca.map(y => y + 1).join(" y ")}: está encendida en todos los
        códigos de estado. Nadie la puso a propósito: la búsqueda la «redescubrió» porque, sin red, hace falta una marca para
        que una regla no encaje con un desplazamiento vertical.</p>` : ""}
        ${m.anclada ? `<p>Esta versión está anclada a filas de ${h}: con ${h} celdas cabe justo el código, pero la regla necesita
        que la red le diga dónde empieza cada casilla.</p>` : ""}`),
      sec("El programa", `<pre class="xcod">${esc(tabla)}</pre>
        <p>Una línea por estado: qué hace al leer 0 y al leer 1 (escribe, mueve L/R, estado siguiente; H = parar).
        ${rs.length} transiciones → ${rs.length} reglas.</p>`),
      sec("Una regla = una transición", `${regla(r0, { ancla: true })}
        <p>«${esc(r0.name)}». La ventana son 2 columnas: la del cabezal y la vecina hacia la que se mueve.</p>
        <ul><li><b>Si</b>: solo las celdas justas para distinguir esta columna (estado + símbolo) de todas las demás columnas
          posibles. El resto es «cualquiera».</li>
        <li><b>Entonces</b>: escribe el símbolo nuevo, borra el código de estado de esta columna y escribe el del estado
          siguiente en la vecina. Si el siguiente es H, no escribe ningún estado: el cabezal desaparece y ya no encaja nada.</li></ul>
        <p>Esta regla especifica ${especificadas(r0)} celdas; el total del programa es ${m.celdas}. Esa es la medida de «mínima
        expresión» que se minimizó por búsqueda exhaustiva.</p>`),
      sec(`Las ${rs.length} reglas`, `${leyenda}${reglas(rs, { ancla: m.anclada })}`),
      sec("Qué mirar", `<p>Ejecuta paso a paso: cada paso es un paso de la máquina. El rosa marca lo que cambió: el símbolo
        escrito y el cabezal que pasa de una columna a la de al lado.${resumen(m.tabla)}</p>`),
    ].join("");
  }

  // ---------- Máquina de Turing universal ----------
  const SIGNIFICA = {
    "#": "inicio de la tira", "B": "inicio de un bloque de estado", "B*": "bloque del estado actual", "B'": "bloque ya contado",
    "W0": "escribe 0", "W1": "escribe 1", "W0*": "escribe 0 (transición en curso)", "W1*": "escribe 1 (transición en curso)",
    "L": "mueve a la izquierda", "R": "mueve a la derecha", "N": "una unidad del estado siguiente", "N*": "N ya contada",
    "S": "separa la transición con 0 de la de con 1", "$": "fin del programa, empieza la cinta",
    "T0": "cinta: 0", "T1": "cinta: 1", "T0*": "cinta: 0 con el cabezal simulado", "T1*": "cinta: 1 con el cabezal simulado",
  };
  function turingUniversal(ex) {
    const U = ex.universal, m = ex.programa, rs = ex.rules();
    const esquema = rejilla(1, U.h, (x, y) => U.filaS.includes(y) ? "lbl px" : "lbl", (x, y) => U.filaS.includes(y) ? "s" : "q");
    const colSim = s => rejilla(1, 5, (x, y) => (U.codS[s] >> y) & 1 ? "dot" : "emp");
    const alfabeto = Object.keys(U.codS).map(s => `<div class="xsim">${colSim(s)}<b>${esc(s)}</b><span>${esc(SIGNIFICA[s] || "")}</span></div>`).join("");
    const { simbolos, inicioCinta } = TURING.tira(m);
    const tipo = s => s === "#" || s === "$" ? "x" : s[0] === "B" ? "b" : s[0] === "T" ? "t" : s === "S" ? "s" : "w";
    const tira = simbolos.map((s, i) => `<span class="xch ${tipo(s)}${i === inicioCinta ? " ini" : ""}">${esc(s)}</span>`).join("");
    const tabla = Object.entries(m.tabla).map(([q, t]) => `${q}: ${t[0] || "-"} ${t[1] || "-"}`).join("\n");
    const porEstado = {};
    for (const r of rs) { const q = r.name.split(" · ")[0]; porEstado[q] = (porEstado[q] || 0) + 1; }
    const r0 = rs[0];
    return [
      sec("La idea", `<p>Las ${rs.length} reglas son siempre las mismas. No simulan este programa: simulan una máquina de
        Turing <b>fija</b> (la universal) que lee el programa escrito en los • y lo ejecuta. Para cambiar de programa se cambian
        los •, no las reglas (pestaña Mundo → «Máquina de Turing universal»).</p>`),
      sec(`Una casilla = una columna de ${U.h} celdas`, `<div class="xfila">${fig(esquema, "s = símbolo (5 filas), q = estado de la universal (7)")}</div>
        <p>Cada columna es una casilla de la cinta de la universal: 5 filas para el símbolo y 7 para el estado de su cabezal
        (2 encima y 5 debajo, que hacen de marca arriba y abajo; todo vacío = el cabezal no está aquí). La universal tiene
        ${Object.keys(U.codQ).length} estados.</p>`),
      sec("El alfabeto (código de 5 filas)", `<div class="xalfa">${alfabeto}</div>
        <p>«T0» tiene el código vacío: una casilla de cinta en blanco es una columna vacía, así que la cinta sigue gratis por la derecha.</p>`),
      sec("Este programa escrito en la tira", `<pre class="xcod">${esc(tabla)}</pre>
        <div class="xtira">${tira}</div>
        <p>De izquierda a derecha: <b>#</b>, un bloque por estado y <b>$</b>; después, la cinta simulada (borde marcado). Cada
        bloque es <b>B</b> + la transición al leer 0 + <b>S</b> + la transición al leer 1. Una transición es W0/W1 (qué escribe),
        L/R (hacia dónde) y tantas <b>N</b> como el número del estado siguiente (A = 1, B = 2…; ninguna = parar). El estado
        actual es el bloque marcado <b>B*</b> y el cabezal simulado es la <b>T*</b>.</p>`),
      sec("Un paso simulado, en 5 fases", `<ol class="xpasos">
        <li><b>Leer</b> (READ): el cabezal universal va a la derecha hasta T* y recuerda en su estado si es 0 o 1.</li>
        <li><b>Buscar la transición</b> (GP, FE, RD): vuelve a la izquierda hasta B*, lo desmarca y entra en la transición de
          ese símbolo (si leyó 1, salta la S); marca su W y recuerda qué escribir y hacia dónde moverse.</li>
        <li><b>Escribir y mover</b> (TT, MK): va a T*, escribe el símbolo y mueve la marca * a la casilla de al lado.</li>
        <li><b>Contar el estado siguiente</b> (BK, CS, C0, CL, SK, CL2, FN, CN): vuelve a la W marcada y, por cada N,
          marca una N como contada (N*) y avanza la marca B* un bloque más desde la izquierda (los ya pasados quedan como B').</li>
        <li><b>Limpiar</b> (UN, CL3, CU): N* → N y B' → B, y vuelta a la fase 1. Si la transición no tenía ninguna N, para:
          el cabezal universal desaparece.</li></ol>
        <p>Cada fase es un paseo de un lado a otro de la tira, así que un paso simulado cuesta muchos pasos universales
        (del orden del largo de la tira por el número del estado siguiente).</p>`),
      sec("Cómo es una regla", `${regla(r0, { ancla: true })}
        <p>«${esc(r0.name)}»: estado de la universal · símbolos que lee → qué escribe (= no cambia), hacia dónde va y estado
        siguiente. Lee la columna del cabezal y escribe su estado en la vecina, igual que la máquina mínima. Los símbolos
        con la misma acción se agrupan en una regla usando «cualquiera» en los bits del código que no importan.</p>
        <p>Reglas por estado: ${Object.entries(porEstado).map(([q, n]) => `${esc(q)} ${n}`).join(" · ")}. En total
        ${U.celdas} celdas especificadas, sin anclaje, con exactamente una coincidencia por paso.</p>`),
    ].join("");
  }

  // ---------- General ----------
  function general() {
    return [
      sec("Cómo funciona el motor", `${leyenda}
        <ul><li>Una regla es un dibujo «Si» y un dibujo «Entonces» del mismo tamaño. Se busca en <b>cualquier posición</b> del
          mundo: la regla no sabe dónde está.</li>
        <li>«Si»: cada celda pide • , vacío o cualquiera. «Entonces»: cada celda pone •, vacía o no se toca.</li>
        <li>La simetría genera las rotaciones y espejos de la regla como variantes.</li>
        <li><b>Secuencial</b>: en cada paso se aplica una sola coincidencia. <b>Paralelo</b>: todas a la vez, leyendo del estado
          anterior; si dos escriben en la misma celda, decide el modo de conflicto.</li>
        <li><b>Anclada</b>: el ancla de la regla solo puede caer sobre la red del mundo. Es información externa a los •.</li></ul>`),
      sec("Explicaciones disponibles", `<p>Elige en la galería un ejemplo de <b>Hormigas</b>, <b>Juego de la Vida</b> o
        <b>Máquinas de Turing</b> para ver aquí cómo funciona por dentro, con sus reglas reales dibujadas.</p>`),
    ].join("");
  }

  /** HTML de la explicación del ejemplo, o null si no tiene una propia. */
  function para(ex) {
    if (!ex) return null;
    const id = ex.id || "";
    if (id === "hormiga6") return hormiga6(ex);
    if (id === "hormigaCruz" || id === "hormigaMinima") return hormigaCruz(ex);
    if (id === "hormigaSinRed") return hormigaSinRed(ex);
    if (ex.bloques) return hormigaBloques(ex);
    if (/^vida-/.test(id) && VIDA) return vida();
    if (ex.minima) return turingMinima(ex);
    if (ex.universal && TURING) return turingUniversal(ex);
    return null;
  }

  global.PuntoExplicaciones = { para, general };
})(typeof window !== "undefined" ? window : globalThis);
