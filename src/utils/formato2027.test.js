import { describe, it, expect } from 'vitest';
import {
  PESO_MINIMO,
  calcularLastre,
  calcularPlanchas,
  parrillaCarrera2,
  calcularPuntos,
  parrillaCarrera3,
  parsearTiempo,
  formatearTiempo,
} from './formato2027.js';

describe('calcularLastre', () => {
  it('calcula el lastre para pesos válidos', () => {
    expect(calcularLastre(68)).toBe(7);
    expect(calcularLastre(75)).toBe(0);
    expect(calcularLastre(80)).toBe(0);
  });

  it('acepta coma decimal en strings', () => {
    expect(calcularLastre('68,5')).toBe(6.5);
  });

  it('devuelve null para pesos no válidos', () => {
    expect(calcularLastre('')).toBe(null);
    expect(calcularLastre(null)).toBe(null);
    expect(calcularLastre(undefined)).toBe(null);
    expect(calcularLastre('abc')).toBe(null);
    expect(calcularLastre(0)).toBe(null);
    expect(calcularLastre(-5)).toBe(null);
  });

  it('expone la constante de peso mínimo', () => {
    expect(PESO_MINIMO).toBe(75);
  });
});

describe('calcularPlanchas', () => {
  it('devuelve null para lastre null', () => {
    expect(calcularPlanchas(null)).toBe(null);
  });

  it('devuelve 0 para lastre 0', () => {
    expect(calcularPlanchas(0)).toBe(0);
  });

  it('redondea hacia arriba en planchas de 5 kg', () => {
    expect(calcularPlanchas(2)).toBe(1);
    expect(calcularPlanchas(5)).toBe(1);
    expect(calcularPlanchas(5.1)).toBe(2);
    expect(calcularPlanchas(10)).toBe(2);
    expect(calcularPlanchas(17)).toBe(4);
    expect(calcularPlanchas(25)).toBe(5);
  });

  it('se encadena con calcularLastre', () => {
    expect(calcularPlanchas(calcularLastre(58))).toBe(4);
  });
});

describe('parrillaCarrera2', () => {
  it('invierte la parrilla con 10 pilotos', () => {
    const resultado = Array.from({ length: 10 }, (_, i) => ({ orden: i + 1, posicion: i + 1 }));
    const parrilla = parrillaCarrera2(resultado);
    expect(parrilla).toHaveLength(10);
    expect(parrilla[0]).toEqual({ orden: 10, posicionSalida: 1 });
    expect(parrilla[9]).toEqual({ orden: 1, posicionSalida: 10 });
  });

  it('invierte la parrilla con 3 pilotos', () => {
    const resultado = [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 3 },
      { orden: 3, posicion: 2 },
    ];
    expect(parrillaCarrera2(resultado)).toEqual([
      { orden: 2, posicionSalida: 1 },
      { orden: 3, posicionSalida: 2 },
      { orden: 1, posicionSalida: 3 },
    ]);
  });

  it('devuelve null si hay una posición duplicada', () => {
    const resultado = [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 1 },
      { orden: 3, posicion: 2 },
    ];
    expect(parrillaCarrera2(resultado)).toBe(null);
  });

  it('devuelve null si falta una posición', () => {
    const resultado = [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 2 },
      { orden: 3, posicion: 3 },
      { orden: 4, posicion: 5 },
    ];
    expect(parrillaCarrera2(resultado)).toBe(null);
  });

  it('devuelve null para lista vacía', () => {
    expect(parrillaCarrera2([])).toBe(null);
  });
});

describe('calcularPuntos', () => {
  it('calcula correctamente un caso completo verificado a mano', () => {
    const qualy = [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 4 },
    ];
    const carrera1 = [
      { orden: 1, posicion: 2, vuelta_rapida: true },
      { orden: 2, posicion: 1 },
    ];
    const carrera2 = [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 3 },
    ];
    const puntos = calcularPuntos({ qualy, carrera1, carrera2 });

    const p1 = puntos.find((p) => p.orden === 1);
    const p2 = puntos.find((p) => p.orden === 2);

    expect(p1.puntosQualy).toBe(3);
    expect(p1.puntosCarrera1).toBe(18);
    expect(p1.puntosCarrera2).toBe(25);
    expect(p1.puntosVueltaRapida).toBe(1);
    expect(p1.total).toBe(47);

    expect(p2.puntosQualy).toBe(0);
    expect(p2.puntosCarrera1).toBe(25);
    expect(p2.puntosCarrera2).toBe(15);
    expect(p2.puntosVueltaRapida).toBe(0);
    expect(p2.total).toBe(40);
  });

  it('las fases incompletas suman 0', () => {
    const qualy = [{ orden: 1, posicion: 1 }];
    const carrera1 = [{ orden: 1, posicion: 1 }];
    const puntos = calcularPuntos({ qualy, carrera1 });
    expect(puntos).toHaveLength(1);
    expect(puntos[0].puntosQualy).toBe(3);
    expect(puntos[0].puntosCarrera1).toBe(25);
    expect(puntos[0].puntosCarrera2).toBe(0);
    expect(puntos[0].total).toBe(28);
  });

  it('considera la unión de órdenes y ordena por orden', () => {
    const qualy = [{ orden: 3, posicion: 2 }];
    const carrera1 = [{ orden: 1, posicion: 5 }];
    const puntos = calcularPuntos({ qualy, carrera1 });
    expect(puntos.map((p) => p.orden)).toEqual([1, 3]);
  });
});

describe('parrillaCarrera3', () => {
  const base = {
    qualy: [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 2 },
    ],
    carrera1: [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 2 },
    ],
    carrera2: [
      { orden: 1, posicion: 2 },
      { orden: 2, posicion: 1 },
    ],
  };

  const tie2 = {
    qualy: [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 1 },
    ],
    carrera1: [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 1 },
    ],
    carrera2: [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 1 },
    ],
  };

  const tie3 = {
    qualy: [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 1 },
      { orden: 3, posicion: 1 },
    ],
    carrera1: [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 1 },
      { orden: 3, posicion: 1 },
    ],
    carrera2: [
      { orden: 1, posicion: 1 },
      { orden: 2, posicion: 1 },
      { orden: 3, posicion: 1 },
    ],
  };

  it('a) sin empates: orden correcto y completa true', () => {
    const res = parrillaCarrera3(base);
    expect(res.completa).toBe(true);
    expect(res.empatesPendientes).toEqual([]);
    expect(res.parrilla.map((p) => p.posicionSalida)).toEqual([1, 2]);
    expect(res.parrilla.map((p) => p.orden)).toEqual([1, 2]);
  });

  it('b) empate de 2 sin tiempos → pendiente vueltaNecesaria 1', () => {
    const res = parrillaCarrera3(tie2);
    expect(res.completa).toBe(false);
    expect(res.empatesPendientes).toEqual([{ ordenes: [1, 2], vueltaNecesaria: 1 }]);
  });

  it('c) empate de 2 resuelto con la vuelta 1', () => {
    const res = parrillaCarrera3(tie2, { 1: [100], 2: [200] });
    expect(res.completa).toBe(true);
    expect(res.empatesPendientes).toEqual([]);
    expect(res.parrilla.map((p) => p.orden)).toEqual([1, 2]);
  });

  it('d) empate de 3: vuelta 1 separa uno, quedan dos → pendiente vueltaNecesaria 2', () => {
    const res = parrillaCarrera3(tie3, { 1: [100], 2: [200], 3: [200] });
    expect(res.completa).toBe(false);
    expect(res.empatesPendientes).toEqual([{ ordenes: [2, 3], vueltaNecesaria: 2 }]);
    expect(res.parrilla.map((p) => p.orden)).toEqual([1, 2, 3]);
  });

  it('e) empate resuelto en la vuelta 2', () => {
    const res = parrillaCarrera3(tie2, { 1: [100, 200], 2: [100, 150] });
    expect(res.completa).toBe(true);
    expect(res.parrilla.map((p) => p.orden)).toEqual([2, 1]);
  });

  it('f) empate resuelto en la vuelta 3', () => {
    const res = parrillaCarrera3(tie2, { 1: [100, 100, 200], 2: [100, 100, 150] });
    expect(res.completa).toBe(true);
    expect(res.parrilla.map((p) => p.orden)).toEqual([2, 1]);
  });

  it('g) empate que sigue tras 3 vueltas → vueltaNecesaria null', () => {
    const res = parrillaCarrera3(tie2, { 1: [100, 100, 100], 2: [100, 100, 100] });
    expect(res.completa).toBe(false);
    expect(res.empatesPendientes).toEqual([{ ordenes: [1, 2], vueltaNecesaria: null }]);
  });

  it('h) desempate con un miembro sin tiempo → pendiente', () => {
    const res = parrillaCarrera3(tie2, { 1: [100] });
    expect(res.completa).toBe(false);
    expect(res.empatesPendientes).toEqual([{ ordenes: [1, 2], vueltaNecesaria: 1 }]);
  });
});

describe('tiempos', () => {
  it('parsea un tiempo con minutos y milisegundos', () => {
    expect(parsearTiempo('1:02.345')).toBe(62345);
  });

  it('parsea un tiempo con coma decimal', () => {
    expect(parsearTiempo('1:02,345')).toBe(62345);
  });

  it('parsea segundos con decimales', () => {
    expect(parsearTiempo('62.345')).toBe(62345);
  });

  it('parsea segundos con un decimal y lo completa a milisegundos', () => {
    expect(parsearTiempo('62,3')).toBe(62300);
  });

  it('parsea segundos enteros', () => {
    expect(parsearTiempo('62')).toBe(62000);
  });

  it('devuelve null para cadena vacía', () => {
    expect(parsearTiempo('')).toBe(null);
  });

  it('devuelve null para texto no numérico', () => {
    expect(parsearTiempo('abc')).toBe(null);
  });

  it('devuelve null si los segundos no están entre 0 y 60', () => {
    expect(parsearTiempo('1:75.000')).toBe(null);
  });

  it('devuelve null para tiempo cero', () => {
    expect(parsearTiempo('0')).toBe(null);
  });

  it('formatea milisegundos con minutos', () => {
    expect(formatearTiempo(62345)).toBe('1:02.345');
  });

  it('formatea milisegundos rellenando segundos y milisegundos', () => {
    expect(formatearTiempo(5007)).toBe('0:05.007');
  });

  it('formatea null como cadena vacía', () => {
    expect(formatearTiempo(null)).toBe('');
  });
});

describe('pilotos sin resultados', () => {
  it('parrillaCarrera3 incluye a los pilotos sin ningún resultado, con 0 puntos', () => {
    const r = parrillaCarrera3({ qualy: [{ orden: 1, posicion: 1 }] }, {}, [1, 2, 3]);
    expect(r.parrilla.map((p) => p.orden)).toEqual([1, 2, 3]);
    expect(r.parrilla[1].total).toBe(0);
    expect(r.empatesPendientes).toEqual([{ ordenes: [2, 3], vueltaNecesaria: 1 }]);
  });
});
