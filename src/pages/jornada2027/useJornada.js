import { useCallback, useEffect, useRef, useState } from 'react';
import {
  getLatestSorteoFromBackend,
  getJornadaFromBackend,
  saveJornadaToBackend,
} from '../../services/backendService';

const DEBOUNCE_MS = 1200;
const REINTENTO_MS = 10000;

function claveBorrador(sorteoId) {
  return 'jornada2027_' + sorteoId;
}

function leerBorrador(sorteoId) {
  try {
    const raw = localStorage.getItem(claveBorrador(sorteoId));
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function escribirBorrador(sorteoId, valor) {
  try {
    localStorage.setItem(claveBorrador(sorteoId), JSON.stringify(valor));
  } catch {
    // Acceso a localStorage no disponible: seguimos sin persistencia local.
  }
}

function fechaHoyLocal() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function crearJornadaInicial(sorteo) {
  const carrera1 = (sorteo.carreras || []).find((c) => Number(c.numero) === 1);
  const pilotos = (carrera1?.asignaciones || [])
    .slice()
    .sort((a, b) => a.orden - b.orden)
    .map((a) => ({
      orden: Number(a.orden),
      nombre: a.nombre,
      sustituye_a: null,
      peso: null,
    }));
  return {
    fecha: fechaHoyLocal(),
    pilotos,
    posiciones: { qualy: [], carrera1: [], carrera2: [] },
    desempates: [],
  };
}

function normalizarJornada(data) {
  return {
    fecha: data.fecha ?? null,
    pilotos: Array.isArray(data.pilotos) ? data.pilotos : [],
    posiciones: {
      qualy: data.posiciones?.qualy ?? [],
      carrera1: data.posiciones?.carrera1 ?? [],
      carrera2: data.posiciones?.carrera2 ?? [],
    },
    desempates: Array.isArray(data.desempates) ? data.desempates : [],
  };
}

export function useJornada(division) {
  const [estado, setEstado] = useState('cargando');
  const [sorteo, setSorteo] = useState(null);
  const [jornada, setJornada] = useState(null);
  const [guardado, setGuardado] = useState({
    estado: 'pendiente',
    ultimoGuardado: null,
    error: null,
  });

  const sorteoRef = useRef(null);
  const jornadaRef = useRef(null);
  const versionRef = useRef(0);
  const loadSeqRef = useRef(0);
  const debounceRef = useRef(null);
  const retryRef = useRef(null);
  const pendingRef = useRef(false);
  const mountedRef = useRef(false);
  const guardarRef = useRef(() => {});

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (debounceRef.current) clearTimeout(debounceRef.current);
      if (retryRef.current) clearTimeout(retryRef.current);
    };
  }, []);

  const programarGuardado = useCallback((retraso) => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => { guardarRef.current(); }, retraso);
  }, []);

  const programarReintento = useCallback(() => {
    if (retryRef.current) clearTimeout(retryRef.current);
    retryRef.current = setTimeout(() => { guardarRef.current(); }, REINTENTO_MS);
  }, []);

  const guardarAhora = useCallback(async () => {
    const s = sorteoRef.current;
    const j = jornadaRef.current;
    if (!s || !j) return;
    const version = versionRef.current;
    setGuardado({ estado: 'guardando', ultimoGuardado: null, error: null });
    const payload = {
      sorteoId: s.id,
      fecha: j.fecha ?? null,
      id_circuito: null,
      pilotos: j.pilotos,
      posiciones: j.posiciones,
      desempates: j.desempates,
    };
    const res = await saveJornadaToBackend(payload);
    if (!mountedRef.current) return;
    if (version !== versionRef.current) {
      // Llegó un cambio más nuevo mientras se guardaba; ese cambio ya programó su guardado.
      return;
    }
    if (res.success) {
      pendingRef.current = false;
      if (retryRef.current) clearTimeout(retryRef.current);
      escribirBorrador(s.id, { jornada: j, pendiente: false, guardadoEn: new Date().toISOString() });
      setGuardado({ estado: 'guardado', ultimoGuardado: new Date(), error: null });
    } else {
      pendingRef.current = true;
      escribirBorrador(s.id, { jornada: j, pendiente: true, guardadoEn: new Date().toISOString() });
      setGuardado({ estado: 'sin-conexion', ultimoGuardado: null, error: res.error || 'Error de conexión' });
      programarReintento();
    }
  }, [programarReintento]);

  useEffect(() => {
    guardarRef.current = guardarAhora;
  }, [guardarAhora]);

  const aplicarCambio = useCallback((updater) => {
    const prev = jornadaRef.current;
    if (!prev) return;
    const next = updater(prev);
    if (!next || next === prev) return;
    jornadaRef.current = next;
    setJornada(next);
    const s = sorteoRef.current;
    if (s) {
      versionRef.current += 1;
      pendingRef.current = true;
      escribirBorrador(s.id, { jornada: next, pendiente: true, guardadoEn: new Date().toISOString() });
      setGuardado({ estado: 'pendiente', ultimoGuardado: null, error: null });
      programarGuardado(DEBOUNCE_MS);
    }
  }, [programarGuardado]);

  // Acepta un valor o una función (anterior) => nuevo, como useState.
  const setPilotos = useCallback((nuevosPilotos) => {
    aplicarCambio((prev) => ({
      ...prev,
      pilotos: typeof nuevosPilotos === 'function' ? nuevosPilotos(prev.pilotos) : nuevosPilotos,
    }));
  }, [aplicarCambio]);

  // Acepta un valor o una función (anterior) => nuevo, como useState.
  const setPosiciones = useCallback((nuevasPosiciones) => {
    aplicarCambio((prev) => ({
      ...prev,
      posiciones: typeof nuevasPosiciones === 'function' ? nuevasPosiciones(prev.posiciones) : nuevasPosiciones,
    }));
  }, [aplicarCambio]);

  // Acepta un valor o una función (anterior) => nuevo, como useState.
  const setDesempates = useCallback((nuevosDesempates) => {
    aplicarCambio((prev) => ({
      ...prev,
      desempates: typeof nuevosDesempates === 'function' ? nuevosDesempates(prev.desempates) : nuevosDesempates,
    }));
  }, [aplicarCambio]);

  // Acepta un valor o una función (anterior) => nuevo, como useState.
  const setFecha = useCallback((nuevaFecha) => {
    aplicarCambio((prev) => ({
      ...prev,
      fecha: typeof nuevaFecha === 'function' ? nuevaFecha(prev.fecha) : nuevaFecha,
    }));
  }, [aplicarCambio]);

  const cargar = useCallback(async () => {
    const seq = ++loadSeqRef.current;
    setEstado('cargando');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (retryRef.current) clearTimeout(retryRef.current);

    // Si la división anterior dejó un borrador pendiente, se intenta guardar antes de cambiar.
    const prevSorteo = sorteoRef.current;
    const prevJornada = jornadaRef.current;
    if (prevSorteo && prevJornada && pendingRef.current) {
      const prevPayload = {
        sorteoId: prevSorteo.id,
        fecha: prevJornada.fecha ?? null,
        id_circuito: null,
        pilotos: prevJornada.pilotos,
        posiciones: prevJornada.posiciones,
        desempates: prevJornada.desempates,
      };
      saveJornadaToBackend(prevPayload).then((r) => {
        if (r && r.success) {
          pendingRef.current = false;
          escribirBorrador(prevSorteo.id, { jornada: prevJornada, pendiente: false, guardadoEn: new Date().toISOString() });
        }
      }).catch(() => {});
    }

    sorteoRef.current = null;
    jornadaRef.current = null;
    pendingRef.current = false;
    versionRef.current = 0;
    setSorteo(null);
    setJornada(null);

    const res = await getLatestSorteoFromBackend(division);
    if (seq !== loadSeqRef.current) return;
    if (!res.success) {
      setEstado('error');
      setGuardado({ estado: 'pendiente', ultimoGuardado: null, error: res.error || 'Error al cargar' });
      return;
    }
    if (!res.data) {
      setEstado('sin-sorteo');
      return;
    }

    const s = res.data;
    sorteoRef.current = s;
    setSorteo(s);

    const jRes = await getJornadaFromBackend(s.id);
    if (seq !== loadSeqRef.current) return;

    let j = jRes.success && jRes.data ? normalizarJornada(jRes.data) : crearJornadaInicial(s);

    const borrador = leerBorrador(s.id);
    let desdeBorrador = false;
    if (borrador && borrador.pendiente === true && borrador.jornada) {
      j = normalizarJornada(borrador.jornada);
      desdeBorrador = true;
    }

    jornadaRef.current = j;
    setJornada(j);
    setEstado('listo');
    if (desdeBorrador) {
      pendingRef.current = true;
      setGuardado({ estado: 'pendiente', ultimoGuardado: null, error: null });
      programarGuardado(0);
    } else {
      setGuardado({ estado: 'guardado', ultimoGuardado: null, error: null });
    }
  }, [division, programarGuardado]);

  useEffect(() => {
    // Carga inicial + recarga al cambiar de división. El setState síncrono de
    // `cargar` (marcar 'cargando') es intencional para mostrar el spinner.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    cargar();
  }, [cargar]);

  const reintentar = useCallback(() => {
    guardarAhora();
  }, [guardarAhora]);

  return {
    estado,
    sorteo,
    jornada,
    setPilotos,
    setPosiciones,
    setDesempates,
    setFecha,
    guardado,
    recargar: cargar,
    reintentar,
  };
}
