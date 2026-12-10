// Lógica pura del formato de carreras 2027. Sin fetch, sin localStorage, sin Date.

/** Peso mínimo (kg) a partir del cual no hay lastre. */
export const PESO_MINIMO = 75;

/** Kilos que equivale una plancha de lastre. */
export const KG_POR_PLANCHA = 5;

/** Puntos de la clasificación (qualy). */
export const PUNTOS_QUALY = { 1: 3, 2: 2, 3: 1 };

/** Puntos de las carreras 1 y 2 (tabla F1). */
export const PUNTOS_CARRERA = { 1: 25, 2: 18, 3: 15, 4: 12, 5: 10, 6: 8, 7: 6, 8: 4, 9: 2, 10: 1 };

/** Puntos por vuelta rápida en cada carrera. */
export const PUNTOS_VUELTA_RAPIDA = 1;

function normalizarPeso(peso) {
  if (typeof peso === 'number') return Number.isFinite(peso) ? peso : NaN;
  if (typeof peso !== 'string') return NaN;
  const s = peso.trim().replace(',', '.');
  if (s === '') return NaN;
  return Number(s);
}

/**
 * Calcula el lastre (kg) a partir del peso. Acepta número o string con coma decimal.
 * Devuelve null si el peso no es un número válido mayor que 0.
 */
export function calcularLastre(peso) {
  const valor = normalizarPeso(peso);
  if (!Number.isFinite(valor) || valor <= 0) return null;
  return Math.round(Math.max(0, PESO_MINIMO - valor) * 10) / 10;
}

/**
 * Número de planchas para un lastre en kg, redondeando hacia arriba.
 * null si el lastre es null; 0 si el lastre es 0.
 */
export function calcularPlanchas(lastre) {
  if (lastre === null || lastre === undefined || !Number.isFinite(lastre)) return null;
  if (lastre <= 0) return 0;
  return Math.ceil(Math.round(lastre * 10) / 10 / KG_POR_PLANCHA);
}

/**
 * Invierte el resultado de la carrera 1 para formar la parrilla de la carrera 2.
 * Devuelve null si las posiciones no son una permutación exacta de 1..N.
 */
export function parrillaCarrera2(resultadoCarrera1) {
  if (!Array.isArray(resultadoCarrera1) || resultadoCarrera1.length === 0) return null;
  const N = resultadoCarrera1.length;
  const posiciones = resultadoCarrera1.map((r) => r.posicion);
  const set = new Set(posiciones);
  if (set.size !== N) return null;
  for (const p of posiciones) {
    if (!Number.isInteger(p) || p < 1 || p > N) return null;
  }
  const parrilla = resultadoCarrera1.map((r) => ({ orden: r.orden, posicionSalida: N + 1 - r.posicion }));
  parrilla.sort((a, b) => a.posicionSalida - b.posicionSalida);
  return parrilla;
}

/**
 * Calcula los puntos de cada piloto a partir de qualy y carreras 1 y 2.
 * Las fases pueden faltar o estar incompletas; un piloto sin posición suma 0.
 */
export function calcularPuntos({ qualy = [], carrera1 = [], carrera2 = [] } = {}, ordenesPilotos = []) {
  const fases = [qualy, carrera1, carrera2];
  // Todos los pilotos de la jornada cuentan, aunque aún no tengan resultados (suman 0).
  const ordenSet = new Set(Array.isArray(ordenesPilotos) ? ordenesPilotos : []);
  for (const fase of fases) {
    if (!Array.isArray(fase)) continue;
    for (const r of fase) {
      if (r && r.orden !== undefined && r.orden !== null) ordenSet.add(r.orden);
    }
  }
  const ordenes = Array.from(ordenSet).sort((a, b) => a - b);

  const data = new Map(ordenes.map((o) => [o, {
    orden: o,
    puntosQualy: 0,
    puntosCarrera1: 0,
    puntosCarrera2: 0,
    puntosVueltaRapida: 0,
    total: 0,
  }]));

  const faseQualy = Array.isArray(qualy) ? qualy : [];
  for (const r of faseQualy) {
    if (!r) continue;
    const d = data.get(r.orden);
    if (!d) continue;
    d.puntosQualy = PUNTOS_QUALY[r.posicion] || 0;
  }

  const faseCarrera1 = Array.isArray(carrera1) ? carrera1 : [];
  for (const r of faseCarrera1) {
    if (!r) continue;
    const d = data.get(r.orden);
    if (!d) continue;
    d.puntosCarrera1 = PUNTOS_CARRERA[r.posicion] || 0;
    if (r.vuelta_rapida) d.puntosVueltaRapida += PUNTOS_VUELTA_RAPIDA;
  }

  const faseCarrera2 = Array.isArray(carrera2) ? carrera2 : [];
  for (const r of faseCarrera2) {
    if (!r) continue;
    const d = data.get(r.orden);
    if (!d) continue;
    d.puntosCarrera2 = PUNTOS_CARRERA[r.posicion] || 0;
    if (r.vuelta_rapida) d.puntosVueltaRapida += PUNTOS_VUELTA_RAPIDA;
  }

  for (const d of data.values()) {
    d.total = d.puntosQualy + d.puntosCarrera1 + d.puntosCarrera2 + d.puntosVueltaRapida;
  }

  return ordenes.map((o) => data.get(o));
}

function pendienteDe(miembros, vueltaNecesaria) {
  const ordenes = miembros.map((m) => m.orden).sort((a, b) => a - b);
  return { ordenes, vueltaNecesaria };
}

function tiempoDe(desempates, orden, nivel) {
  const arr = desempates[orden];
  if (!Array.isArray(arr)) return undefined;
  return arr[nivel - 1];
}

function resolverEmpates(miembros, desempates, nivel) {
  if (miembros.length <= 1) {
    return { ordenados: miembros.slice(), pendientes: [] };
  }

  if (nivel > 3) {
    const ordenados = miembros.slice().sort((a, b) => a.orden - b.orden);
    return { ordenados, pendientes: [pendienteDe(miembros, null)] };
  }

  const faltaAlguno = miembros.some((m) => {
    const t = tiempoDe(desempates, m.orden, nivel);
    return t === null || t === undefined;
  });

  if (faltaAlguno) {
    const ordenados = miembros.slice().sort((a, b) => a.orden - b.orden);
    return { ordenados, pendientes: [pendienteDe(miembros, nivel)] };
  }

  const conTiempo = miembros.map((m) => ({ ...m, t: tiempoDe(desempates, m.orden, nivel) }));
  conTiempo.sort((a, b) => a.t - b.t);

  const ordenados = [];
  const pendientes = [];
  let i = 0;
  while (i < conTiempo.length) {
    let j = i;
    while (j + 1 < conTiempo.length && conTiempo[j + 1].t === conTiempo[i].t) j++;
    const sub = conTiempo.slice(i, j + 1);
    if (sub.length === 1) {
      ordenados.push(sub[0]);
    } else {
      const res = resolverEmpates(sub, desempates, nivel + 1);
      ordenados.push(...res.ordenados);
      pendientes.push(...res.pendientes);
    }
    i = j + 1;
  }
  return { ordenados, pendientes };
}

/**
 * Calcula la parrilla de la carrera 3 a partir de los puntos acumulados y los
 * desempates por vuelta rápida (en ms) de los pilotos empatados.
 */
export function parrillaCarrera3({ qualy, carrera1, carrera2 } = {}, desempates = {}, ordenesPilotos = []) {
  const puntos = calcularPuntos({ qualy, carrera1, carrera2 }, ordenesPilotos);
  const porTotal = puntos.slice().sort((a, b) => (b.total - a.total) || (a.orden - b.orden));

  const ordenados = [];
  const empatesPendientes = [];
  let i = 0;
  while (i < porTotal.length) {
    let j = i;
    while (j + 1 < porTotal.length && porTotal[j + 1].total === porTotal[i].total) j++;
    const grupo = porTotal.slice(i, j + 1);
    const res = resolverEmpates(grupo, desempates, 1);
    ordenados.push(...res.ordenados);
    empatesPendientes.push(...res.pendientes);
    i = j + 1;
  }

  const parrilla = ordenados.map((p, idx) => ({
    posicionSalida: idx + 1,
    orden: p.orden,
    total: p.total,
    desglose: {
      puntosQualy: p.puntosQualy,
      puntosCarrera1: p.puntosCarrera1,
      puntosCarrera2: p.puntosCarrera2,
      puntosVueltaRapida: p.puntosVueltaRapida,
    },
  }));

  const posicionPorOrden = new Map(parrilla.map((p) => [p.orden, p.posicionSalida]));
  empatesPendientes.sort((a, b) => {
    const pa = Math.min(...a.ordenes.map((o) => posicionPorOrden.get(o)));
    const pb = Math.min(...b.ordenes.map((o) => posicionPorOrden.get(o)));
    return pa - pb;
  });

  return {
    parrilla,
    empatesPendientes,
    completa: empatesPendientes.length === 0,
  };
}

/**
 * Convierte un tiempo de vuelta escrito a mano a milisegundos.
 * Acepta "1:02.345", "1:02,345", "62.345", "62,345", "62.3" o "62". Devuelve null si no es válido o es <= 0.
 */
export function parsearTiempo(texto) {
  if (typeof texto !== 'string') return null;
  const limpio = texto.trim().replace(',', '.');
  if (limpio === '') return null;

  let minutos = 0;
  let segundos;

  if (limpio.includes(':')) {
    const partes = limpio.split(':');
    if (partes.length !== 2) return null;
    const [minTexto, segTexto] = partes;
    if (!/^\d+$/.test(minTexto)) return null;
    if (!/^\d+(\.\d{1,3})?$/.test(segTexto)) return null;
    minutos = parseInt(minTexto, 10);
    segundos = Number(segTexto);
    if (!(segundos >= 0 && segundos < 60)) return null;
  } else {
    if (!/^\d+(\.\d{1,3})?$/.test(limpio)) return null;
    segundos = Number(limpio);
  }

  if (!Number.isFinite(segundos)) return null;

  const ms = Math.round((minutos * 60 + segundos) * 1000);
  if (ms <= 0) return null;
  return ms;
}

/** Formatea milisegundos como "m:ss.mmm" (p. ej. 62345 → "1:02.345"). null o undefined → ''. */
export function formatearTiempo(ms) {
  if (ms === null || ms === undefined) return '';
  const total = Math.max(0, Math.round(Number(ms)));
  if (!Number.isFinite(total)) return '';
  const minutos = Math.floor(total / 60000);
  const segundos = Math.floor((total % 60000) / 1000);
  const milisegundos = total % 1000;
  return `${minutos}:${String(segundos).padStart(2, '0')}.${String(milisegundos).padStart(3, '0')}`;
}
