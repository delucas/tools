#!/usr/bin/env node
/**
 * Ejecuta las pruebas de los bloques `__PURE_START__` / `__PURE_END__`
 * que cada herramienta marca como lógica sin DOM.
 *
 * Sin dependencias: extrae el bloque del index.html y lo evalúa en un
 * contexto aislado de node.
 */

import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { webcrypto } from 'node:crypto';
import { createContext, runInContext } from 'node:vm';

const RAIZ = new URL('..', import.meta.url);
const RAIZ_PATH = fileURLToPath(RAIZ);

// Los valores creados dentro del contexto de vm tienen otro prototipo:
// se normalizan a JSON para poder compararlos con deepEqual.
const plano = (valor) => JSON.parse(JSON.stringify(valor));

const CASOS = {
  rompecabezas: {
    exportar: ['TAMANOS', 'mezclar', 'intercambiar', 'cortar', 'contorno', 'ubicadas', 'formatoTiempo', 'normalizarEstado'],
    pruebas: (t) => [
      ['mezclar: están todas y ninguna en su lugar', () => {
        for (const n of t.TAMANOS) for (let k = 0; k < 50; k++) {
          const orden = t.mezclar(n * n);
          assert.equal(new Set(orden).size, n * n);
          assert.equal(t.ubicadas(orden), 0);
        }
      }],
      ['intercambiar: mueve sueltas y respeta las ubicadas', () => {
        const orden = [1, 2, 0, 3];
        assert.equal(t.intercambiar(orden, 0, 3), false);
        assert.equal(t.intercambiar(orden, 1, 1), false);
        assert.equal(t.intercambiar(orden, 0, 2), true);
        assert.deepEqual(orden, [0, 2, 1, 3]);
        assert.equal(t.intercambiar(orden, 1, 2), true);
        assert.equal(t.ubicadas(orden), 4);
      }],
      ['contorno: las piezas encastran sin huecos ni superposición', () => {
        const n = 5, w = 3, h = 2, cortes = t.cortar(n);
        const clave = (x, y) => `${x.toFixed(6)},${y.toFixed(6)}`.replace(/-(0\.0+)(?=,|$)/g, '$1');
        const aristas = new Map();
        let area = 0;
        for (let p = 0; p < n * n; p++) {
          const pts = t.contorno(p, n, cortes, w, h).map(([x, y]) => [x + (p % n) * w, y + Math.floor(p / n) * h]);
          pts.forEach(([x, y], i) => {
            const [x2, y2] = pts[(i + 1) % pts.length];
            area += (x * y2 - x2 * y) / 2;
            const ida = `${clave(x, y)}|${clave(x2, y2)}`, vuelta = `${clave(x2, y2)}|${clave(x, y)}`;
            if (!aristas.delete(vuelta)) aristas.set(ida, true);
          });
        }
        assert.ok(Math.abs(area - n * n * w * h) < 1e-6);
        assert.equal(aristas.size, 4 * n); // solo queda sin pareja el marco
      }],
      ['formatoTiempo y normalizarEstado', () => {
        assert.deepEqual([0, 65, 600].map(t.formatoTiempo), ['0:00', '1:05', '10:00']);
        assert.deepEqual(plano(t.normalizarEstado(null)), { n: 3, forma: 'encastre', mejores: {} });
        assert.deepEqual(plano(t.normalizarEstado({ n: 4, forma: 'cuadrada', mejores: { 5: 80, 7: 'x', 9: 1 } })), { n: 3, forma: 'cuadrada', mejores: { 5: 80 } });
      }]
    ]
  },
  notas: {
    exportar: ['examenInicial', 'curvaDe', 'frecuencias', 'ordenarRefs', 'colorDe', 'repartir', 'errorDe', 'aNota', 'referenciasDe', 'calificar', 'normalizarEstado', 'tablaTexto'],
    pruebas: (t) => {
      const puntos = (...ps) => t.repartir(ps.map(p => ({ puntos: p })));
      const marcar = (ex, siglas) => Object.fromEntries(siglas.map((s, i) => [ex.consignas[i].id, ex.escala.find(e => e.sigla === s)?.id]));
      return [
        ['repartir: parejo, con especiales y sumas imposibles', () => {
          assert.deepEqual(plano(puntos(null, '', null, null)), { puntos: [25, 25, 25, 25] });
          assert.deepEqual(plano(puntos(40, null, null)), { puntos: [40, 30, 30] });
          assert.deepEqual(plano(puntos(33.3, 33.3, 33.4)), { puntos: [33.3, 33.3, 33.4] });
          assert.match(puntos(50, 40).error, /faltan 10 /);
          assert.match(puntos(70, 40, null).error, /sobran 10 /);
          assert.match(puntos(60, 40, null).error, /no queda nada/);
          assert.match(puntos(-5, null).error, /0 a 100/);
        }],
        ['aNota: referencias exactas, intermedias y redondeos', () => {
          const refs = t.referenciasDe(t.examenInicial());
          const n = (p, r = 'centesimos') => t.aNota(p, refs, r);
          assert.deepEqual([0, 30, 60, 70, 80, 90, 100].map(p => n(p)), [1, 2.5, 4, 5.5, 7, 8.5, 10]);
          assert.equal(n(59.9999999999), 4);
          assert.deepEqual([n(55), n(55, 'medio'), n(55, 'entero'), n(55, 'abajo')], [3.75, 4, 4, 3]);
          assert.equal(n(60 - 1e-12, 'abajo'), 4);
        }],
        ['calificar: suma ponderada, faltantes y modo directo', () => {
          const ex = t.examenInicial();
          ex.consignas[0].puntos = 40; // las otras cuatro valen 15
          const r = t.calificar(ex, marcar(ex, ['B', 'B-', 'R', 'R-', 'M']));
          assert.deepEqual(plano(r), { obtenidos: [40, 11.25, 7.5, 3.75, 0], pct: 62.5, nota: 4.38, faltan: 0 });
          assert.equal(t.calificar(ex, marcar(ex, ['B', 'N/C'])).faltan, 3);
          ex.modo = 'directa';
          assert.equal(t.calificar(ex, marcar(ex, ['B', 'B-', 'R', 'R-', 'M'])).nota, 62.5);
          const tres = t.examenInicial(); tres.consignas.length = 3;
          assert.equal(t.calificar(tres, marcar(tres, ['B', 'B', 'B'])).nota, 10);
        }],
        ['salto: menos de 4 es 2, salvo en escala lineal', () => {
          const ex = t.examenInicial();
          const nota = (...s) => t.calificar(ex, marcar(ex, s)).nota;
          const curva = () => plano(t.curvaDe(ex).map(r => [r.pct, r.nota]));
          assert.deepEqual([nota('M', 'M', 'M', 'M', 'M'), nota('B', 'B', 'R', 'R-', 'M'), nota('B', 'B', 'B', 'M', 'M'), nota('B', 'B', 'B', 'R-', 'M')], [2, 2, 4, 4.75]);
          assert.deepEqual(curva(), [[0, 2], [60, 2], [60, 4], [80, 7], [100, 10]]);
          ex.referencias[2].pct = 50; ex.referencias[2].nota = 4; ex.referencias.push({ pct: 60, nota: 4 });
          assert.deepEqual(curva(), [[0, 2], [50, 2], [50, 4], [60, 4], [80, 7], [100, 10]]);
          ex.referencias = [{ pct: 0, nota: 1 }, { pct: 100, nota: 3 }]; assert.match(t.errorDe(ex), /nadie llega a 4/);
          ex.salto = false; assert.equal(t.errorDe(ex), ''); assert.equal(nota('B', 'B', 'B', 'B', 'B'), 3);
          assert.equal(t.normalizarEstado({ examen: plano(ex) }).examen.salto, false);
          delete ex.salto; assert.equal(t.normalizarEstado({ examen: plano(ex) }).examen.salto, true);
          ex.salto = true; ex.modo = 'directa'; assert.equal(nota('R', 'M', 'M', 'M', 'M'), 10);
        }],
        ['nota mínima: 2 por convención, configurable y con guardados viejos', () => {
          const ex = t.examenInicial(); ex.salto = false;
          const nota = (...s) => t.calificar(ex, marcar(ex, s)).nota;
          const curva = () => plano(t.curvaDe(ex).map(r => [r.pct, r.nota]));
          assert.deepEqual([nota('M', 'M', 'M', 'M', 'M'), nota('B-', 'M', 'M', 'M', 'M'), nota('B', 'R-', 'M', 'M', 'M')], [2, 2, 2.25]);
          assert.deepEqual(curva(), [[0, 2], [20, 2], [60, 4], [80, 7], [100, 10]]);
          ex.minima = 11; assert.match(t.errorDe(ex), /mínima/);
          ex.minima = 10; assert.equal(t.errorDe(ex), ''); assert.deepEqual(curva(), [[0, 10], [100, 10]]);
          ex.minima = ''; assert.equal(nota('M', 'M', 'M', 'M', 'M'), 1); assert.deepEqual(curva()[0], [0, 1]);
          assert.equal(t.normalizarEstado({ examen: plano(ex) }).examen.minima, '');
          delete ex.minima; assert.equal(t.normalizarEstado({ examen: plano(ex) }).examen.minima, 2);
          ex.minima = 2; ex.modo = 'directa'; assert.equal(nota('M', 'M', 'M', 'M', 'M'), 0);
        }],
        ['frecuencias: bordes, escala larga y redondeo que pasa el máximo', () => {
          const f = (...a) => { const r = t.frecuencias(...a); return [r.ancho, r.tramos.map(x => x.desde).join(' '), r.tramos.map(x => x.n).join('')]; };
          assert.deepEqual(plano(f([4, 4.99, 5, 1, 10], 1, 10)), [1, '1 2 3 4 5 6 7 8 9 10', '1002100001']);
          assert.deepEqual(plano(f([49.99, 50, 100], 0, 100)), [10, '0 10 20 30 40 50 60 70 80 90 100', '00001100001']);
          assert.deepEqual(plano(f([10], 0, 9.5)), [1, '0 1 2 3 4 5 6 7 8 9 10', '00000000001']);
        }],
        ['ordenarRefs: extremos fijos y vacías al final', () => {
          assert.deepEqual(plano(t.ordenarRefs([0, 100, '', 80, 9, '', 60].map(pct => ({ pct }))).map(r => r.pct)), [0, 100, 9, 60, 80, '', '']);
        }],
        ['colorDe: escala inicial y siglas propias', () => {
          assert.deepEqual(plano(t.examenInicial().escala.map(t.colorDe)), ['verde', 'verde-claro', 'amarillo', 'naranja-claro', 'rojo', 'blanco']);
          assert.deepEqual([t.colorDe({ sigla: 'nc', pct: 0 }), t.colorDe({ sigla: 'MB', pct: 90 }), t.colorDe({ sigla: 'x', pct: 10 })], ['blanco', 'verde-claro', 'naranja-claro']);
        }],
        ['errorDe: referencias repetidas, decrecientes o incompletas', () => {
          const con = (pct, nota) => { const ex = t.examenInicial(); ex.referencias.push({ pct, nota }); return t.errorDe(ex); };
          assert.equal(t.errorDe(t.examenInicial()), '');
          assert.match(con(60, 5), /dos referencias/);
          assert.match(con(70, 3), /es menor/);
          assert.match(con('', 5), /necesita/);
        }],
        ['normalizarEstado y tablaTexto', () => {
          assert.equal(t.normalizarEstado({ examen: {} }), null);
          assert.equal(t.normalizarEstado(null), null);
          const e = t.normalizarEstado({ examen: t.examenInicial() });
          assert.deepEqual(plano(t.normalizarEstado(plano(e))), plano(e));
          e.examen.consignas.length = 2;
          const ana = { nombre: 'Ana\tP', marcas: marcar(e.examen, ['B', 'B-']) };
          assert.equal(t.tablaTexto(e.examen, [ana, { nombre: '', marcas: {} }]),
            'Estudiante\tConsigna 1\tConsigna 2\t%\tNota\nAna P\tB\tB-\t87,5\t8,13\nEstudiante 2\t\t\t\t');
        }],
      ];
    },
  },
  auriculares: {
    exportar: ['posAFrec', 'frecAPos', 'textoFrec', 'zonaDe', 'aDb', 'resumirOnda', 'diagnosticar'],
    pruebas: (t) => [
      ['frecuencias: escala logarítmica, ida y vuelta', () => {
        assert.equal(t.posAFrec(0), 20);
        assert.ok(Math.abs(t.posAFrec(1) - 20000) < 1e-6);
        assert.ok(Math.abs(t.posAFrec(t.frecAPos(440)) - 440) < 1e-6);
        assert.ok(Math.abs(t.posAFrec(2) - 20000) < 1e-6);
        assert.equal(t.textoFrec(440.4), '440 Hz');
        assert.equal(t.textoFrec(1500), '1,50 kHz');
        assert.equal(t.zonaDe(30), 'subgraves');
        assert.equal(t.zonaDe(10000), 'agudos');
      }],
      ['aDb: escala y silencio', () => {
        assert.equal(t.aDb(1), 0);
        assert.equal(t.aDb(0), -100);
        assert.ok(Math.abs(t.aDb(0.5) + 6.02) < 0.01);
      }],
      ['resumirOnda: extremos por tramo', () => {
        assert.deepEqual(plano(t.resumirOnda([0.1, -0.5, 0.9, 0.2], 2)), [[-0.5, 0.1], [0, 0.9]]);
        assert.equal(t.resumirOnda([0.5], 4).length, 4);
      }],
      ['diagnosticar: umbrales', () => {
        assert.deepEqual([-80, -40, -10, 0].map(d => t.diagnosticar(d).nivel), ['mal', 'bajo', 'bien', 'alto']);
      }],
    ],
  },
  coto: {
    exportar: ['codigoDe', 'fotoDe', 'cantidadValida', 'escribirPedido', 'leerPedido', 'productoDesdeJson', 'normalizarEstado', 'catalogoATexto', 'sumarCatalogo'],
    pruebas: (t) => [
      ['codigoDe: links y códigos', () => {
        assert.equal(t.codigoDe('https://www.coto.com.ar/sitios/cdigi/productos/arroz/_/R-00571983-00571983-200?x=1'), '00571983');
        assert.equal(t.codigoDe('https://www.cotodigital3.com.ar/sitios/cdigi/producto/placeholder/_/A-00568466-00568466-200'), '00568466');
        assert.equal(t.codigoDe(' 571983 '), '00571983');
        assert.equal(t.codigoDe('sku00571983'), '00571983');
        assert.equal(t.codigoDe('arroz'), null);
        assert.equal(t.codigoDe('https://www.coto.com.ar/categorias/almacen'), null);
      }],
      ['fotoDe: carpeta por centena', () => {
        assert.match(t.fotoDe('00513594'), /\/00513500\/00513594\.jpg$/);
      }],
      ['pedido en la URL: ida, vuelta y basura', () => {
        const c = { '00571983': 2, '00005381': 1 };
        assert.deepEqual(plano(t.leerPedido(t.escribirPedido(c))), c);
        assert.deepEqual(plano(t.leerPedido('5x1,00571983x0,00571983xz,<b>')), {});
        assert.deepEqual(plano(t.leerPedido(null)), {});
        assert.equal(t.cantidadValida('500'), 99);
        assert.equal(t.cantidadValida('hola'), 0);
      }],
      ['productoDesdeJson: exige que el código coincida', () => {
        const json = { contents: [{ Main: [{
          breadcrumbsConstructor: [{ label: 'Inicio' }, { label: 'Almacén' }],
          record: { attributes: { 'sku.repositoryId': ['sku00571983'], 'sku.displayName': ['Arroz  1kg\n'], 'sku.activePrice': ['2866.700000'], 'product.unidades.esPesable': ['0'] } }
        }] }] };
        assert.deepEqual(plano(t.productoDesdeJson('00571983', json)), { id: '00571983', nombre: 'Arroz 1kg', cat: 'Almacén', precio: 2866.7, porPeso: false });
        assert.equal(t.productoDesdeJson('00571900', json), null);
        assert.equal(t.productoDesdeJson('00571983', {}), null);
      }],
      ['normalizarEstado: descarta repetidos, inválidos y huérfanos', () => {
        const p = { id: '00571983', nombre: 'Arroz', cat: 'Almacén', fav: true, precio: 10 };
        const r = t.normalizarEstado({ productos: [p, p, { id: 'x', nombre: 'mal' }], cantidades: { '00571983': 3, '00000001': 1 } });
        assert.deepEqual(plano(r), { productos: [p], cantidades: { '00571983': 3 } });
        assert.equal(t.normalizarEstado({}), null);
      }],
      ['catálogo en archivo: ida, vuelta y suma sin borrar', () => {
        const a = { id: '00000001', nombre: 'A', cat: 'X', fav: false, precio: 5 };
        const b = { id: '00000002', nombre: 'B', cat: 'X', fav: true, precio: 7 };
        const leidos = t.normalizarEstado(JSON.parse(t.catalogoATexto([{ ...a, nombre: 'A2' }]))).productos;
        assert.deepEqual(plano(leidos), [{ ...a, nombre: 'A2', precio: 0 }]);
        assert.deepEqual(plano(t.sumarCatalogo([a, b], leidos)), [{ ...a, nombre: 'A2' }, b]);
        assert.equal(t.sumarCatalogo([], leidos).length, 1);
      }],
    ],
  },
  crontab: {
    exportar: ['parseCron', 'describirCron', 'proximasEjecuciones', 'contarPorHora'],
    pruebas: (t) => [
      ['parseCron: expresión válida y nombres', () => {
        const r = t.parseCron('*/15 9-17 * JAN MON-FRI');
        assert.equal(r.ok, true);
        assert.deepEqual(plano(r.campos[0]), [0, 15, 30, 45]);
        assert.deepEqual(plano(r.campos[1]), [9, 10, 11, 12, 13, 14, 15, 16, 17]);
        assert.deepEqual(plano(r.campos[3]), [1]);
        assert.deepEqual(plano(r.campos[4]), [1, 2, 3, 4, 5]);
      }],
      ['parseCron: domingo 7 y macro', () => {
        const r = t.parseCron('0 0 * * 7');
        assert.deepEqual(plano(r.campos[4]), [0]);
        assert.equal(t.parseCron('@daily').texto, '0 0 * * *');
        assert.equal(t.parseCron('nada').ok, false);
        assert.equal(t.parseCron('* * * *').ok, false);
        assert.equal(t.parseCron('60 * * * *').ok, false);
        assert.equal(t.parseCron('*/0 * * * *').ok, false);
      }],
      ['describirCron: frases básicas', () => {
        const d = (s) => { const r = t.parseCron(s); return t.describirCron(r.campos, r.estrellas); };
        assert.equal(d('* * * * *'), 'Se ejecuta cada minuto.');
        assert.equal(d('*/5 * * * *'), 'Se ejecuta cada 5 minutos.');
        assert.equal(d('0 9 * * 1-5'), 'Se ejecuta a las 09:00, de lunes a viernes.');
        assert.match(d('0 0 1 * *'), /el día 1 de cada mes/);
        assert.match(d('30 8 * * 1'), /los lunes/);
      }],
      ['proximasEjecuciones: respeta días y horas', () => {
        const r = t.parseCron('0 9 * * 1-5');
        const desde = new Date(2026, 0, 2, 10, 0, 0); // viernes 2 de enero de 2026
        const prox = t.proximasEjecuciones(r.campos, r.estrellas, desde, 3);
        assert.equal(prox.length, 3);
        assert.deepEqual(plano(prox.map(d => [d.getDay(), d.getDate(), d.getHours(), d.getMinutes()])), [
          [1, 5, 9, 0], [2, 6, 9, 0], [3, 7, 9, 0],
        ]);
      }],
      ['proximasEjecuciones: DOM y DOW se combinan con OR', () => {
        const r = t.parseCron('0 0 1 * 1');
        const desde = new Date(2026, 0, 1, 12, 0, 0); // jueves 1 de enero de 2026
        const prox = t.proximasEjecuciones(r.campos, r.estrellas, desde, 3);
        assert.deepEqual(plano(prox.map(d => d.getDate())), [5, 12, 19]); // lunes
        assert.deepEqual(plano(t.proximasEjecuciones(t.parseCron('0 0 31 2 *').campos, t.parseCron('0 0 31 2 *').estrellas, desde, 3)), []);
      }],
      ['contarPorHora: distribución por hora', () => {
        const r = t.parseCron('*/30 9-17 * * 1-5');
        const vie = new Date(2026, 0, 2); // viernes
        const sab = new Date(2026, 0, 3); // sábado
        const cv = t.contarPorHora(r.campos, r.estrellas, vie);
        assert.equal(cv[9], 2);
        assert.equal(cv[17], 2);
        assert.equal(cv[8], 0);
        assert.equal(t.contarPorHora(r.campos, r.estrellas, sab).reduce((a, b) => a + b, 0), 0);
      }],
    ],
  },
  algolab: {
    exportar: ['suitById', 'cardKey', 'faceLabel', 'buildCardRequest', 'encodeState', 'decodeState'],
    pruebas: (t) => [
      ['faceLabel: A, J, Q, K', () => {
        assert.equal(t.faceLabel(1), 'A');
        assert.equal(t.faceLabel(11), 'J');
        assert.equal(t.faceLabel(12), 'Q');
        assert.equal(t.faceLabel(13), 'K');
        assert.equal(t.faceLabel(7), '7');
      }],
      ['cardKey y suitById', () => {
        assert.equal(t.cardKey(3, 'hearts'), '3|hearts');
        assert.equal(t.suitById('diamonds').id, 'diamonds');
        assert.equal(t.suitById('no-existe').id, 'hearts');
      }],
      ['buildCardRequest: cartas únicas del palo', () => {
        const { cards, agotadas } = t.buildCardRequest(new Set(), {
          cantidad: 3, min: 1, max: 5, palo: 'hearts',
        });
        assert.equal(cards.length, 3);
        assert.equal(agotadas, false);
        assert.equal(new Set(cards.map(c => c.valor)).size, 3);
        assert.ok(cards.every(c => c.palo === 'hearts' && c.valor >= 1 && c.valor <= 5));
      }],
      ['buildCardRequest: avisa cuando se agota', () => {
        const usadas = new Set([t.cardKey(1, 'hearts'), t.cardKey(2, 'hearts')]);
        const { cards, resto, agotadas } = t.buildCardRequest(usadas, {
          cantidad: 2, min: 1, max: 2, palo: 'hearts',
        });
        assert.equal(cards.length, 0);
        assert.equal(resto, 2);
        assert.equal(agotadas, true);
      }],
      ['buildCardRequest: comodín', () => {
        const { cards } = t.buildCardRequest(new Set(), { cantidad: 5, palo: 'joker' });
        assert.deepEqual(plano(cards), [{ valor: null, palo: 'joker' }]);
      }],
      ['encodeState/decodeState: ida y vuelta', () => {
        const estado = {
          objects: [
            { kind: 'card', x: 10, y: 20, valor: 5, palo: 'hearts', bocaAbajo: true },
            { kind: 'chip', x: 1, y: 2, color: '#00b894' },
            { kind: 'marker', x: 3, y: 4, color: '#2d3436', rot: true },
          ],
        };
        const vuelta = t.decodeState(t.encodeState(estado));
        assert.equal(vuelta.objects.length, 3);
        assert.equal(vuelta.objects[0].valor, 5);
        assert.equal(vuelta.objects[0].palo, 'hearts');
        assert.equal(vuelta.objects[0].bocaAbajo, true);
        assert.equal(vuelta.objects[1].color, '#00b894');
        assert.equal(vuelta.objects[2].rot, true);
      }],
      ['decodeState: rechaza basura', () => {
        assert.equal(t.decodeState(''), null);
        assert.equal(t.decodeState('X1;C,1,2'), null);
        assert.equal(t.decodeState('A1;C,1,2,3'), null);
      }],
    ],
  },

  envolver: {
    exportar: ['calcular'],
    pruebas: (t) => {
      const cerca = (a, b) => assert.ok(Math.abs(a - b) < 0.01, `${a} ≠ ${b}`);
      return [
        ['calcular: caja 30×20×5 sin margen', () => {
          const r = t.calcular([30, 20, 5], 0);
          cerca(r.convencional.area, 1750);
          cerca(r.japones.ancho, Math.sqrt(3) * 25);
          cerca(r.japones.largo, 30 / Math.sqrt(3) + 25);
          assert.equal(r.japones.eje, 30);
          cerca(r.diagonal.largo, Math.SQRT2 * 35);
          assert.deepEqual(plano(r.diagonal.base), [30, 20]);
        }],
        ['calcular: cubo, diagonal = convencional (NRICH: 2a√2)', () => {
          const r = t.calcular([10, 10, 10], 0);
          cerca(r.convencional.ancho, 40);
          cerca(r.convencional.largo, 20);
          cerca(r.diagonal.largo, 20 * Math.SQRT2);
          cerca(r.diagonal.area, r.convencional.area);
        }],
        ['calcular: el margen se suma a cada medida', () => {
          const r = t.calcular([30, 20, 5], 2);
          cerca(r.convencional.ancho, 52);
          cerca(r.convencional.largo, 37);
          cerca(r.diagonal.area, (Math.SQRT2 * 35 + 2) ** 2);
        }],
        ['calcular: medidas inválidas', () => {
          assert.equal(t.calcular([0, 1, 1], 0), null);
          assert.equal(t.calcular([NaN, 1, 1], 0), null);
          assert.equal(t.calcular(['', 1, 1], 0), null);
        }],
      ];
    },
  },

  moneda: {
    exportar: ['randInt', 'resultadoMoneda'],
    pruebas: (t) => [
      ['resultadoMoneda', () => {
        assert.equal(t.resultadoMoneda(1), 'Sí');
        assert.equal(t.resultadoMoneda(2), 'No');
      }],
      ['randInt queda dentro del rango', () => {
        for (let i = 0; i < 200; i++) {
          const dos = t.randInt(2);
          assert.ok(dos === 1 || dos === 2, `randInt(2) devolvió ${dos}`);
          const seis = t.randInt(6);
          assert.ok(seis >= 1 && seis <= 6, `randInt(6) devolvió ${seis}`);
        }
        assert.equal(t.randInt(1), 1);
      }],
    ],
  },

  oracle: {
    exportar: ['elegirRespuesta', 'encodeOracle', 'decodeOracle'],
    pruebas: (t) => [
      ['elegirRespuesta toma los extremos', () => {
        assert.equal(t.elegirRespuesta(() => 0), 'Es seguro');
        assert.equal(t.elegirRespuesta(() => 0.999999), 'Concéntrate y vuelve a preguntar');
      }],
      ['encodeOracle/decodeOracle: ida y vuelta', () => {
        const link = t.encodeOracle('¿Llueve mañana?', 4);
        const vuelta = t.decodeOracle(link);
        assert.deepEqual(plano(vuelta), { pregunta: '¿Llueve mañana?', indice: 4 });
      }],
      ['decodeOracle: decodifica % y acentos una sola vez', () => {
        const vuelta = t.decodeOracle('?p=100%25%20de%20posibilidades&r=1');
        assert.deepEqual(plano(vuelta), { pregunta: '100% de posibilidades', indice: 1 });
      }],
      ['decodeOracle: entradas inválidas', () => {
        assert.equal(t.decodeOracle(''), null);
        assert.equal(t.decodeOracle('?r=99'), null);
        assert.deepEqual(plano(t.decodeOracle('?r=99&p=hola')), { pregunta: 'hola', indice: -1 });
      }],
    ],
  },

  barras: {
    exportar: ['digitoControl', 'validar'],
    pruebas: (t) => [
      ['digitoControl: EAN-13, EAN-8 y UPC-A', () => {
        assert.equal(t.digitoControl('400638133393'), '1');
        assert.equal(t.digitoControl('9638507'), '4');
        assert.equal(t.digitoControl('03600029145'), '2');
      }],
      ['validar: completa o verifica el dígito de control', () => {
        assert.equal(t.validar('EAN13', '400638133393').codigo, '4006381333931');
        assert.equal(t.validar('EAN13', '4006 3813 3393 1').codigo, '4006381333931');
        assert.match(t.validar('EAN13', '4006381333930').error, /debería ser 1/);
        assert.match(t.validar('EAN8', '123').error, /7 u 8|7 o 8/);
        assert.equal(t.validar('UPC', '03600029145').codigo, '036000291452');
      }],
      ['validar: ITF par, Code 128 ASCII, vacío', () => {
        assert.equal(t.validar('ITF', '1234').codigo, '1234');
        assert.match(t.validar('ITF', '123').error, /par/);
        assert.match(t.validar('ITF', '12a4').error, /dígitos/);
        assert.equal(t.validar('CODE128', 'Hola-123').codigo, 'Hola-123');
        assert.match(t.validar('CODE128', 'ñandú').error, /ASCII/);
        assert.equal(t.validar('CODE128', '  ').error, '');
      }],
    ],
  },

  retoque: {
    exportar: ['medidasSalida', 'fmtBytes'],
    pruebas: (t) => [
      ['medidasSalida: sin campo escrito sigue al recorte', () => {
        assert.deepEqual(plano(t.medidasSalida(1920, 1080, '800', '800', true, null)), { ancho: 1920, alto: 1080 });
      }],
      ['medidasSalida: con proporción manda el último campo escrito', () => {
        assert.deepEqual(plano(t.medidasSalida(1920, 1080, '1280', '999', true, 'ancho')), { ancho: 1280, alto: 720 });
        assert.deepEqual(plano(t.medidasSalida(1920, 1080, '999', '540', true, 'alto')), { ancho: 960, alto: 540 });
      }],
      ['medidasSalida: sin proporción valen los dos', () => {
        assert.deepEqual(plano(t.medidasSalida(1920, 1080, '1000', '1000', false, 'alto')), { ancho: 1000, alto: 1000 });
        assert.deepEqual(plano(t.medidasSalida(1920, 1080, '1000', '', false, 'ancho')), { ancho: 1000, alto: 1080 });
      }],
      ['medidasSalida: nunca da 0', () => {
        assert.deepEqual(plano(t.medidasSalida(4000, 10, '100', '', true, 'ancho')), { ancho: 100, alto: 1 });
      }],
      ['fmtBytes', () => {
        assert.equal(t.fmtBytes(500), '500 B');
        assert.equal(t.fmtBytes(2048), '2 KB');
        assert.equal(t.fmtBytes(1572864), '1,5 MB');
      }],
    ],
  },

  stats: {
    exportar: ['parsearColumna', 'medidas', 'cuantil'],
    pruebas: (t) => [
      ['parsearColumna: una columna con encabezado', () => {
        assert.deepEqual(
          plano(t.parsearColumna('valor\n1\n2\n3')),
          { datos: [1, 2, 3], descartados: 0, columnas: 1, header: true },
        );
      }],
      ['parsearColumna: coma decimal', () => {
        const r = t.parsearColumna('3,5\n4,25\n-1,5');
        assert.deepEqual(plano(r.datos), [3.5, 4.25, -1.5]);
        assert.equal(r.descartados, 0);
      }],
      ['parsearColumna: ignora valores no numéricos', () => {
        const r = t.parsearColumna('1\nN/A\n2\n\n3');
        assert.deepEqual(plano(r.datos), [1, 2, 3]);
        assert.equal(r.descartados, 1);
      }],
      ['parsearColumna: CSV de una columna con separador ;', () => {
        const r = t.parsearColumna('valor;\n1;\n2;');
        assert.deepEqual(plano(r.datos), [1, 2]);
        assert.equal(r.header, true);
      }],
      ['parsearColumna: usa la primera columna numérica', () => {
        const r = t.parsearColumna('x,y\n1,10\n2,20\n3,30');
        assert.deepEqual(plano(r.datos), [1, 2, 3]);
        assert.equal(r.columnas, 2);
        assert.equal(r.header, true);
      }],
      ['cuantil: interpolación R-7', () => {
        assert.equal(t.cuantil([1, 2, 3, 4], 0.25), 1.75);
        assert.equal(t.cuantil([1, 2, 3, 4], 0.5), 2.5);
        assert.equal(t.cuantil([1, 2, 3, 4], 0.75), 3.25);
      }],
      ['medidas: centro y dispersión', () => {
        const m = t.medidas([1, 2, 3, 4]);
        assert.equal(m.n, 4);
        assert.equal(m.media, 2.5);
        assert.equal(m.mediana, 2.5);
        assert.equal(m.q1, 1.75);
        assert.equal(m.q3, 3.25);
        assert.equal(m.iqr, 1.5);
        assert.equal(m.min, 1);
        assert.equal(m.max, 4);
        assert.equal(m.varianza, 5 / 3);
        assert.deepEqual(plano(m.modas), []);
        assert.deepEqual(plano(m.outliers), []);
      }],
      ['medidas: moda y outliers', () => {
        const m = t.medidas([1, 2, 2, 3, 100]);
        assert.deepEqual(plano(m.modas), [2]);
        assert.equal(m.modaFreq, 2);
        assert.deepEqual(plano(m.outliers), [100]);
        assert.equal(m.bigoteAlto, 3);
      }],
      ['medidas: asimetría y curtosis de una serie simétrica', () => {
        const m = t.medidas([1, 2, 3, 4, 5]);
        assert.ok(Math.abs(m.asimetria) < 1e-12);
        assert.ok(Math.abs(m.curtosis - (-1.2)) < 1e-9);
      }],
    ],
  },

  cuadernillo: {
    exportar: ['imponer', 'caras', 'ubicar'],
    pruebas: (t) => [
      ['imponer: un cuadernillo de 2 hojas', () => {
        assert.deepEqual(plano(t.imponer(8, 2)), [
          { cuadernillo: 0, frente: [7, 0], dorso: [1, 6] },
          { cuadernillo: 0, frente: [5, 2], dorso: [3, 4] },
        ]);
      }],
      ['imponer: el último cuadernillo es más corto y lleva los blancos', () => {
        const h = t.imponer(10, 2); // 8 + 2 páginas -> 2 hojas + 1 hoja
        assert.equal(h.length, 3);
        assert.deepEqual(plano(h[2]), { cuadernillo: 1, frente: [null, 8], dorso: [9, null] });
        assert.deepEqual(plano(t.imponer(0, 4)), []);
      }],
      ['imponer: cada página aparece una sola vez', () => {
        const h = t.imponer(37, 5);
        const usadas = h.flatMap(x => [...x.frente, ...x.dorso]).filter(p => p !== null).sort((a, b) => a - b);
        assert.deepEqual(plano(usadas), Array.from({ length: 37 }, (_, i) => i));
      }],
      ['caras: doble faz, giro y pasadas a mano', () => {
        const h = t.imponer(4, 1);
        assert.deepEqual(plano(t.caras(h).todas), [{ paginas: [3, 0], giro: 0 }, { paginas: [1, 2], giro: 0 }]);
        assert.deepEqual(plano(t.caras(h, { girar: true }).todas[1]), { paginas: [2, 1], giro: 180 });
        const m = t.caras(t.imponer(8, 1), { modo: 'manual', invertir: true });
        assert.deepEqual(plano(m.frentes.map(c => c.paginas)), [[3, 0], [7, 4]]);
        assert.deepEqual(plano(m.dorsos.map(c => c.paginas)), [[5, 6], [1, 2]]);
      }],
      ['ubicar: centra y gira según /Rotate', () => {
        const caja = { x: 0, y: 0, width: 100, height: 200 };
        assert.deepEqual(plano(t.ubicar(100, 200, 0, caja)), { x: 0, y: 0, width: 100, height: 200, angulo: 0 });
        // apaisada girada 90°: queda parada y llena la caja
        assert.deepEqual(plano(t.ubicar(200, 100, 90, caja)), { x: 0, y: 200, width: 200, height: 100, angulo: -90 });
        assert.deepEqual(plano(t.ubicar(100, 200, 180, caja)), { x: 100, y: 200, width: 100, height: 200, angulo: -180 });
        assert.deepEqual(plano(t.ubicar(200, 100, 270, caja)), { x: 100, y: 0, width: 200, height: 100, angulo: -270 });
      }],
    ],
  },

  hornallas: {
    exportar: ['aSegundos', 'fmt', 'restante', 'avance', 'lleva', 'recordar', 'cargarEstado'],
    pruebas: (t) => [
      ['aSegundos: suma, redondea, topea y rechaza negativos', () => {
        assert.equal(t.aSegundos(10, 30), 630);
        assert.equal(t.aSegundos('', ''), 0);
        assert.equal(t.aSegundos(-1, 30), 0);
        assert.equal(t.aSegundos(99999, 0), 24 * 3600);
      }],
      ['fmt: m:ss, h:mm:ss y pasado de tiempo', () => {
        assert.equal(t.fmt(0), '0:00');
        assert.equal(t.fmt(59.2), '1:00');
        assert.equal(t.fmt(3725), '1:02:05');
        assert.equal(t.fmt(-45.7), '-0:45');
      }],
      ['restante y avance según el estado', () => {
        const corriendo = { estado: 'corriendo', finAt: 10000, total: 20, restante: 20 };
        assert.equal(t.restante(corriendo, 5000), 5);
        assert.equal(t.avance(corriendo, 5000), 0.75);
        assert.equal(t.restante({ ...corriendo, estado: 'terminado' }, 12000), -2);
        assert.equal(t.avance({ ...corriendo, estado: 'terminado' }, 12000), 1);
        assert.equal(t.restante({ estado: 'pausado', restante: 7 }, 99999), 7);
      }],
      ['lleva: suma tramos cerrados, el actual y lo pasado de tiempo', () => {
        assert.equal(t.lleva({ estado: 'corriendo', tramoAt: 1000, previo: 30 }, 11000), 40);
        assert.equal(t.lleva({ estado: 'terminado', tramoAt: 1000, previo: 0 }, 5000), 4);
        assert.equal(t.lleva({ estado: 'pausado', tramoAt: 1000, previo: 25 }, 99999), 25);
        assert.equal(t.lleva({ estado: 'corriendo', finAt: 9000 }, 5000), 0); // guardado antes de este cambio
      }],
      ['recordar: sin duplicados, el último primero, con tope', () => {
        let r = t.recordar([], 'Fideos', 540);
        r = t.recordar(r, 'Arroz', 1080);
        r = t.recordar(r, 'fideos', 540);
        assert.deepEqual(plano(r), [{ nombre: 'fideos', base: 540 }, { nombre: 'Arroz', base: 1080 }]);
        assert.equal(t.recordar(r, 'Fideos', 600).length, 3);
        assert.equal(t.recordar(Array.from({ length: 8 }, (_, i) => ({ nombre: `x${i}`, base: 60 })), 'y', 60).length, 8);
      }],
      ['cargarEstado: vence lo que terminó con la página cerrada y descarta basura', () => {
        const e = t.cargarEstado({ timers: [
          { id: 'a', nombre: 'Huevo', base: 360, estado: 'corriendo', finAt: 1000 },
          { id: 'b', nombre: 'Pan', base: 60, estado: 'corriendo', finAt: 9000 },
          { id: 'c', nombre: 'Malo', base: 0, estado: 'listo' },
          null,
        ], recientes: [{ nombre: 'Huevo', base: 360 }, 'x'] }, 5000);
        assert.deepEqual(plano(e.timers.map(x => [x.id, x.estado])), [['a', 'terminado'], ['b', 'corriendo']]);
        assert.equal(e.recientes.length, 1);
        assert.deepEqual(plano(t.cargarEstado(null, 0)), { timers: [], recientes: [] });
      }],
    ],
  },

  regexorcista: {
    exportar: ['normalizar', 'gruposDe', 'coincidencias', 'probarCasos', 'sospechas', 'clasificar', 'rasgos', 'aCodigo'],
    pruebas: (t) => [
      ['normalizar: descarta tipos ajenos y flags inválidas', () => {
        const s = t.normalizar({ patron: 1, flags: 'ggiz', texto: 'hola', completa: 'si' });
        assert.equal(s.flags, 'gi');
        assert.equal(s.texto, 'hola');
        assert.equal(typeof s.patron, 'string');
        assert.equal(s.completa, true);
      }],
      ['gruposDe: numerados y con nombre, ignora clases y escapes', () => {
        assert.deepEqual(plano(t.gruposDe('(a)(?:b)(?<x>c)[(]\\((?=d)(?<!e)')), [null, 'x']);
      }],
      ['coincidencias: posiciones, grupos y vacías sin bucle infinito', () => {
        const r = t.coincidencias('(?<a>\\d)(x)?', 'g', '1x 2');
        assert.deepEqual(plano(r.lista.map(m => [m.inicio, m.fin, m.grupos.map(g => [g.nombre, g.valor, g.inicio])])), [
          [0, 2, [['a', '1', 0], [null, 'x', 1]]],
          [3, 4, [['a', '2', 3], [null, null, null]]],
        ]);
        assert.equal(t.coincidencias('a*', 'g', 'bab').lista.length, 4);
        assert.equal(t.coincidencias('a', '', 'aaa').lista.length, 1);
        assert.equal(t.coincidencias('a', 'g', 'aaaa', 2).cortado, true);
      }],
      ['probarCasos: completa vs contiene, con alternativas', () => {
        const c = t.probarCasos('a|ab', 'g', ['ab'], ['abc'], true);
        assert.equal(c.pasan, 2);
        assert.equal(t.probarCasos('a|ab', 'g', ['ab'], ['abc'], false).pasan, 1);
        assert.equal(t.probarCasos('^x$', 'm', ['x'], ['x\nx'], true).pasan, 2);
      }],
      ['sospechas y clasificar', () => {
        assert.equal(t.sospechas('^(a+)+$').length, 1);
        assert.equal(t.sospechas('(a|ab)*c').length, 1);
        assert.equal(t.sospechas('\\d{4}-\\d{2}').length, 0);
        assert.equal(t.clasificar([{ n: 2, ms: 1 }], 26).nivel, 'danger');
        assert.match(t.clasificar([{ n: 1000, ms: 1 }, { n: 2000, ms: 2 }], null).texto, /Lineal/);
        assert.match(t.clasificar([{ n: 1000, ms: 1 }, { n: 2000, ms: 4 }], null).texto, /Cuadrático/);
        assert.match(t.clasificar([{ n: 4, ms: 0.001 }], null).texto, /Despreciable/);
      }],
      ['rasgos: detecta lo que no porta', () => {
        const ids = (p, f = '') => plano(t.rasgos(p, f).map(r => r.id));
        assert.deepEqual(ids('(?<=x)\\1'), ['lookbehind', 'referencias']);
        assert.deepEqual(ids('a$'), ['dolar']);
        assert.deepEqual(ids('a$', 'm'), []);
        assert.deepEqual(ids('\\.\\$'), []);
      }],
      ['aCodigo: escapa bien en cada lenguaje', () => {
        assert.equal(t.aCodigo('a/b', 'g', 'js').split('\n')[0], 'const re = /a\\/b/g;');
        assert.match(t.aCodigo('(?<y>\\d)\\k<y>', 'i', 'python'), /re\.compile\(r'\(\?P<y>\\d\)\(\?P=y\)', re\.IGNORECASE\)/);
        assert.match(t.aCodigo('\\d', 'is', 'go'), /MustCompile\(`\(\?is\)\\d`\)/);
        assert.match(t.aCodigo('"\\d"', '', 'java'), /Pattern\.compile\("\\"\\\\d\\""\)/);
        assert.match(t.aCodigo("it's\\d", 'g', 'php'), /preg_match_all\('\/it\\'s\\\\d\/'/);
        assert.match(t.aCodigo('"x"', 'm', 'csharp'), /new Regex\(@"""x""", RegexOptions\.Multiline\)/);
      }],
    ],
  },

  ukelele: {
    exportar: ['AFINACIONES', 'frecuencia', 'cents', 'nombreDe', 'cuerdaCercana', 'detectar', 'normalizar'],
    pruebas: (t) => {
      const sr = 48000;
      const onda = (f, armonicos = [1]) => Float32Array.from({ length: 2048 }, (_, i) =>
        armonicos.reduce((s, a, k) => s + a * Math.sin(2 * Math.PI * f * (k + 1) * i / sr), 0) * 0.3);
      return [
        ['frecuencia, cents y nombres', () => {
          assert.equal(t.frecuencia(69), 440);
          assert.ok(Math.abs(t.frecuencia(60) - 261.63) < 0.01);
          assert.ok(Math.abs(t.frecuencia(69, 442) - 442) < 1e-9);
          assert.ok(Math.abs(t.cents(t.frecuencia(70), 440) - 100) < 1e-9);
          assert.equal(t.nombreDe(67), 'Sol4');
          assert.equal(t.nombreDe(55), 'Sol3');
        }],
        ['cuerdaCercana: elige la cuerda y el desvío', () => {
          const m = t.AFINACIONES.estandar.midis;
          assert.equal(t.cuerdaCercana(392, m).indice, 0);
          const c = t.cuerdaCercana(325, m);
          assert.equal(c.indice, 2);
          assert.ok(c.cents < -20 && c.cents > -30);
          assert.equal(t.cuerdaCercana(196, t.AFINACIONES.grave.midis).indice, 0);
        }],
        ['detectar: senos puros y con armónicos fuertes, sin errores de octava', () => {
          for (const f of [146.83, 196, 261.63, 329.63, 440, 493.88]) {
            assert.ok(Math.abs(t.cents(t.detectar(onda(f), sr), f)) < 2, `seno ${f}`);
            assert.ok(Math.abs(t.cents(t.detectar(onda(f, [0.6, 1, 0.5, 0.3]), sr), f)) < 2, `armónicos ${f}`);
          }
        }],
        ['detectar: silencio y ruido devuelven null', () => {
          assert.equal(t.detectar(new Float32Array(2048), sr), null);
          let x = 1;
          const ruido = Float32Array.from({ length: 2048 }, () => ((x = (x * 16807) % 2147483647) / 2147483647 - 0.5));
          assert.equal(t.detectar(ruido, sr), null);
        }],
        ['normalizar: valores fuera de rango vuelven al default', () => {
          assert.deepEqual(plano(t.normalizar(null)), { afinacion: 'estandar', la: 440 });
          assert.deepEqual(plano(t.normalizar({ afinacion: 'grave', la: '442' })), { afinacion: 'grave', la: 442 });
          assert.deepEqual(plano(t.normalizar({ afinacion: 'x', la: 1000 })), { afinacion: 'estandar', la: 440 });
        }],
      ];
    },
  },

  'aqui-y-ahora': {
    exportar: ['normalizar', 'vacia', 'aQuery', 'fechaLarga', 'cuentaAtras', 'enlaceMapa', 'textoMensaje', 'ics'],
    pruebas: (t) => {
      const c = t.normalizar({ que: ' Mate ', donde: 'La plaza, fuente', fecha: '2026-12-21', hora: '19:00', nota: 'Traer; termo', lat: '-34.60371234', lon: '-58.38159' });
      return [
        ['normalizar: recorta, valida y descarta basura', () => {
          assert.equal(c.que, 'Mate');
          assert.equal(c.lat, -34.60371);
          const m = t.normalizar({ que: 3, fecha: '2026-13-01', hora: '25:00', lat: '95', lon: '0', nota: 'x'.repeat(400) });
          assert.deepEqual(plano([m.que, m.fecha, m.hora, m.lat, m.nota.length]), ['', '', '', null, 300]);
          assert.equal(t.normalizar({ lat: '', lon: '' }).lat, null);
          assert.equal(t.normalizar({ fecha: '2026-02-31' }).fecha, '');
          assert.equal(t.normalizar({ fecha: '2028-02-29' }).fecha, '2028-02-29');
          assert.equal(t.vacia(t.normalizar(null)), true);
        }],
        ['aQuery: ida y vuelta por la URL', () => {
          const q = t.aQuery(c);
          assert.deepEqual(plano(t.normalizar(Object.fromEntries(new URLSearchParams(q)))), plano(c));
          assert.equal(t.aQuery(t.normalizar({ que: 'a b' })), 'que=a+b');
        }],
        ['fechaLarga y cuentaAtras por días de calendario', () => {
          assert.match(t.fechaLarga('2026-12-21'), /^Lunes, 21 de diciembre de 2026$/);
          const ahora = new Date(2026, 11, 9, 23, 59);
          assert.equal(t.cuentaAtras('2026-12-21', ahora), 'Faltan 12 días');
          assert.equal(t.cuentaAtras('2026-12-10', ahora), 'Es mañana');
          assert.equal(t.cuentaAtras('2026-12-09', ahora), '¡Es hoy!');
          assert.equal(t.cuentaAtras('2026-12-01', ahora), 'Fue hace 8 días');
          assert.equal(t.cuentaAtras('', ahora), '');
        }],
        ['textoMensaje y enlaceMapa', () => {
          const txt = t.textoMensaje(c, 'https://x/?q');
          assert.match(txt, /^📌 Mate\n📍 La plaza, fuente\n🗓️ Lunes, 21 de diciembre de 2026\n🕖 19:00 h\n📝 Traer; termo\n🗺️ https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=-34\.60371%2C-58\.38159\n🔗 https:\/\/x\/\?q$/);
          assert.equal(t.textoMensaje(t.normalizar({ que: 'Solo' }), ''), '📌 Solo');
          assert.match(t.enlaceMapa(t.normalizar({ donde: 'La plaza' })), /query=La%20plaza$/);
          assert.equal(t.enlaceMapa(t.normalizar(null)), '');
        }],
        ['ics: hora flotante, escapes y día completo', () => {
          const ahora = new Date(Date.UTC(2026, 11, 9, 12));
          const e = t.ics(t.normalizar({ ...c, hora: '23:30' }), ahora);
          assert.match(e, /\r\nDTSTART:20261221T233000\r\nDTEND:20261222T003000\r\n/);
          assert.match(e, /LOCATION:La plaza\\, fuente\r\n/);
          assert.match(e, /DESCRIPTION:Traer\\; termo\r\nGEO:-34\.60371;-58\.38159\r\n/);
          const d = t.ics(t.normalizar({ que: 'Cumple', fecha: '2026-12-31' }), ahora);
          assert.match(d, /DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101\r\nSUMMARY:Cumple/);
        }],
      ];
    },
  },

  'taller-pdf': {
    exportar: ['parsearRango', 'trozos', 'intercalar'],
    pruebas: (t) => [
      ['parsearRango: sueltas, tramos y abiertos', () => {
        assert.deepEqual(plano(t.parsearRango('1-3, 8, 10-', 12)), [0, 1, 2, 7, 9, 10, 11]);
        assert.deepEqual(plano(t.parsearRango('-2', 5)), [0, 1]);
        assert.deepEqual(plano(t.parsearRango('3,1,3', 5)), [0, 2]);
        assert.deepEqual(plano(t.parsearRango('', 5)), []);
        assert.deepEqual(plano(t.parsearRango('pares', 5)), [1, 3]);
        assert.deepEqual(plano(t.parsearRango('Impares, 2', 5)), [0, 1, 2, 4]);
      }],
      ['parsearRango: inválidos', () => {
        assert.equal(t.parsearRango('0', 5), null);
        assert.equal(t.parsearRango('6', 5), null);
        assert.equal(t.parsearRango('4-2', 5), null);
        assert.equal(t.parsearRango('a', 5), null);
        assert.equal(t.parsearRango('-', 5), null);
      }],
      ['trozos: tramos de n', () => {
        assert.deepEqual(plano(t.trozos([1, 2, 3, 4, 5], 2)), [[1, 2], [3, 4], [5]]);
        assert.deepEqual(plano(t.trozos([1, 2], 0)), [[1], [2]]);
        assert.deepEqual(plano(t.trozos([], 3)), []);
      }],
      ['intercalar: frentes y dorsos al revés', () => {
        assert.deepEqual(plano(t.intercalar([1, 3, 5, 6, 4, 2])), [1, 2, 3, 4, 5, 6]);
        assert.deepEqual(plano(t.intercalar([1, 3, 5, 4, 2])), [1, 2, 3, 4, 5]);
        assert.deepEqual(plano(t.intercalar([])), []);
      }],
    ],
  },

  tabletop: {
    exportar: [
      'normalize', 'parseDelimited', 'guessSep', 'parseMarkdown', 'parseAscii',
      'toAscii', 'toLatex', 'toRichTable', 'toHtml', 'generate',
    ],
    pruebas: (t) => [
      ['normalize rellena filas cortas', () => {
        assert.deepEqual(plano(t.normalize([['a'], ['b', 'c']])), [['a', ''], ['b', 'c']]);
      }],
      ['parseDelimited respeta comillas y saltos', () => {
        assert.deepEqual(plano(t.parseDelimited('a,b\n1,2', ',')), [['a', 'b'], ['1', '2']]);
        assert.deepEqual(
          plano(t.parseDelimited('a,b\n"x, y",2', ',')),
          [['a', 'b'], ['x, y', '2']],
        );
        assert.deepEqual(
          plano(t.parseDelimited('a,b\n"di ""hola""",2', ',')),
          [['a', 'b'], ['di "hola"', '2']],
        );
      }],
      ['guessSep elige ; o ,', () => {
        assert.equal(t.guessSep('a;b;c'), ';');
        assert.equal(t.guessSep('a,b,c'), ',');
        assert.equal(t.guessSep('"a;b",c'), ',');
      }],
      ['parseMarkdown y parseAscii', () => {
        assert.deepEqual(
          plano(t.parseMarkdown('| A | B |\n|---|---|\n| 1 | 2 |')),
          { rows: [['A', 'B'], ['1', '2']], hasHeader: true },
        );
        assert.deepEqual(
          plano(t.parseAscii('| A | B |\n| 1 | 2 |')),
          { rows: [['A', 'B'], ['1', '2']], hasHeader: false },
        );
      }],
      ['toAscii conserva el contenido', () => {
        const salida = t.toAscii([['A', 'B'], ['1', '2']], true);
        assert.match(salida, /\| A \| B \|/);
        assert.match(salida, /\+[-=+]+\+/);
      }],
      ['toLatex escapa caracteres especiales', () => {
        const salida = t.toLatex([['a_b', '50%']]);
        assert.match(salida, /a\\_b/);
        assert.match(salida, /50\\%/);
      }],
      ['toHtml escapa HTML', () => {
        assert.match(t.toHtml([['<b>x</b>']], false), /&lt;b&gt;x&lt;\/b&gt;/);
      }],
      ['toRichTable genera tabla', () => {
        assert.match(t.toRichTable([['A'], ['1']], true), /<table[\s\S]*<th[\s\S]*<td/);
      }],
      ['generate cubre los tabs', () => {
        assert.match(t.generate('md', [['A'], ['1']], true), /\| A \|/);
        assert.match(t.generate('csv-c', [['A'], ['1']], true), /^A\n1$/);
        assert.match(t.generate('latex', [['A']], true), /\\begin\{tabular\}/);
      }],
    ],
  },

  fortaleza: {
    exportar: ['alfabeto', 'bitsIngenuos', 'analizar', 'duracion', 'segundos', 'nivel', 'consejos'],
    pruebas: (t) => [
      ['alfabeto e ingenuos: suma las clases presentes', () => {
        assert.equal(t.alfabeto('abc'), 26);
        assert.equal(t.alfabeto('aB3!'), 26 + 26 + 10 + 33);
        assert.equal(t.alfabeto('ñ'), 100);
        assert.equal(t.bitsIngenuos(''), 0);
        assert.equal(t.bitsIngenuos('abcd'), 4 * Math.log2(26));
      }],
      ['analizar: contraseñas conocidas, con leet y mayúsculas', () => {
        const p = t.analizar('password');
        assert.deepEqual(plano(p.tokens.map(x => x.tipo)), ['comun']);
        assert.ok(p.bits < 5);
        const l = t.analizar('P@ssw0rd');
        assert.deepEqual(plano(l.tokens.map(x => [x.tipo, x.texto])), [['comun', 'P@ssw0rd']]);
        assert.ok(l.bits > p.bits && l.bits < 10);
      }],
      ['analizar: secuencias, teclado, repeticiones y años', () => {
        const tipos = (s) => plano(t.analizar(s).tokens.map(x => x.tipo));
        assert.deepEqual(tipos('qwerty123'), ['comun', 'secuencia']);
        assert.deepEqual(tipos('aaaaaa'), ['repeticion']);
        assert.deepEqual(tipos('zyxw'), ['secuencia']);
        assert.deepEqual(tipos('asdfgh'), ['teclado']);
        assert.deepEqual(tipos('Racing1987!'), ['comun', 'año', 'azar']);
      }],
      ['analizar: sin patrones queda la cuenta ingenua', () => {
        const r = t.analizar('x7#Kq9!mZ2vL');
        assert.deepEqual(plano(r.tokens.map(x => x.tipo)), ['azar']);
        assert.equal(r.bits, r.ingenuo);
        assert.ok(t.analizar('Racing1987!').bits < t.analizar('Racing1987!').ingenuo);
      }],
      ['duracion y segundos: unidades, plural y extremos', () => {
        assert.equal(t.duracion(0.5), 'al instante');
        assert.equal(t.duracion(1), '1 segundo');
        assert.equal(t.duracion(150), '2 minutos');
        assert.equal(t.duracion(86400 * 3), '3 días');
        assert.equal(t.duracion(31557600 * 2500), '2 mil años');
        assert.equal(t.duracion(Infinity), 'más que la edad del universo');
        assert.equal(t.segundos(11, 1), 1024);
      }],
      ['nivel y consejos', () => {
        assert.equal(t.nivel(10).nombre, 'Muy débil');
        assert.equal(t.nivel(70).nombre, 'Fuerte');
        assert.equal(t.consejos('x7#Kq9!mZ2vLp3', t.analizar('x7#Kq9!mZ2vLp3')).length, 0);
        const c = t.consejos('P@ssw0rd', t.analizar('P@ssw0rd'));
        assert.ok(c.some(x => /a→@/.test(x)));
        assert.ok(c.some(x => /largo/.test(x)));
      }],
    ],
  },

  joystick: {
    exportar: ['esquemaDe', 'etiqueta', 'aplicarZonaMuerta', 'sectorDe', 'registrar', 'circularidad', 'deriva', 'SECTORES'],
    pruebas: (t) => [
      ['esquemaDe y etiqueta según fabricante y disposición', () => {
        assert.equal(t.esquemaDe('DualSense Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 0ce6)'), 'ps');
        assert.equal(t.esquemaDe('Pro Controller (Vendor: 057e Product: 2009)'), 'nintendo');
        assert.equal(t.esquemaDe('Xbox Wireless Controller (Vendor: 045e)'), 'xbox');
        assert.equal(t.etiqueta(0, 'ps', true), '✕');
        assert.equal(t.etiqueta(7, 'nintendo', true), 'ZR');
        assert.equal(t.etiqueta(0, 'xbox', false), 'B0');
        assert.equal(t.etiqueta(25, 'xbox', true), 'B25');
      }],
      ['aplicarZonaMuerta: radial y reescalada', () => {
        assert.deepEqual(plano(t.aplicarZonaMuerta(0.05, 0.05, 0.1)), [0, 0]);
        assert.deepEqual(plano(t.aplicarZonaMuerta(1, 0, 0.1)), [1, 0]);
        const [x] = t.aplicarZonaMuerta(0.55, 0, 0.1);
        assert.ok(Math.abs(x - 0.5) < 1e-9);
        assert.deepEqual(plano(t.aplicarZonaMuerta(0.3, 0, 0)), [0.3, 0]);
      }],
      ['registrar y circularidad: máximo por sector', () => {
        const s = new Array(t.SECTORES).fill(0);
        t.registrar(s, 0.1, 0); // cerca del centro: no cuenta
        assert.deepEqual(plano(t.circularidad(s)), { cobertura: 0, error: null });
        t.registrar(s, 0.9, 0.01);
        t.registrar(s, 1, 0.01);
        t.registrar(s, 0, -1.1);
        assert.equal(t.sectorDe(1, 0.01), 0);
        const c = t.circularidad(s);
        assert.equal(c.cobertura, 2 / t.SECTORES);
        assert.ok(c.error > 0.04 && c.error < 0.06);
      }],
      ['deriva: umbrales', () => {
        assert.equal(t.deriva(0.01).texto, 'centrada');
        assert.equal(t.deriva(0.08).texto, 'deriva leve');
        assert.equal(t.deriva(0.2).texto, 'deriva');
      }],
    ],
  },

  pantalla: {
    exportar: ['mediana', 'estimarHz', 'relacion', 'PRUEBAS'],
    pruebas: (t) => [
      ['estimarHz: redondea a frecuencias comunes y cuenta saltos', () => {
        const r = t.estimarHz([16.7, 16.6, 16.7, 33.4, 16.6]);
        assert.equal(r.nominal, 60);
        assert.equal(r.salteados, 1);
        assert.equal(t.estimarHz(new Array(10).fill(1000 / 144)).nominal, 144);
        assert.equal(t.estimarHz(new Array(10).fill(1000 / 59.94)).nominal, 60);
        assert.equal(t.estimarHz(new Array(10).fill(1000 / 63)).nominal, 63);
        assert.equal(t.estimarHz([]), null);
        assert.equal(t.mediana([3, 1, 2, 4]), 2.5);
      }],
      ['relacion: nombres comunes, orientación y reducción', () => {
        assert.equal(t.relacion(1920, 1080), '16:9');
        assert.equal(t.relacion(1080, 1920), '16:9');
        assert.equal(t.relacion(2560, 1600), '16:10');
        assert.equal(t.relacion(3440, 1440), '21:9');
        assert.equal(t.relacion(2340, 1080), '19.5:9');
        assert.equal(t.relacion(2400, 1080), '20:9');
        assert.equal(t.relacion(1366, 768), '16:9');
        assert.equal(t.relacion(1000, 300), '10:3');
      }],
      ['PRUEBAS: ids únicos y con ayuda', () => {
        assert.equal(new Set(t.PRUEBAS.map(p => p.id)).size, t.PRUEBAS.length);
        assert.ok(t.PRUEBAS.every(p => p.ayuda));
      }],
    ],
  },

  escalas: {
    exportar: ['RAZONES', 'serie', 'metricas', 'presetDe', 'fmt', 'geometriaGrafico', 'geometriaEscalera', 'geometriaEspiral', 'normalizar'],
    pruebas: (t) => {
      const cerca = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) < tol, `${a} != ${b}`);
      return [
        ['serie: b·rⁿ hacia abajo y hacia arriba', () => {
          const s = t.serie(16, 1.25, 2, 3);
          assert.deepEqual(plano(s.map(p => p.n)), [-2, -1, 0, 1, 2, 3]);
          cerca(s[0].v, 10.24);
          assert.equal(s[2].v, 16);
          cerca(s[5].v, 31.25);
        }],
        ['metricas: pasos para duplicar y decuplicar', () => {
          cerca(t.metricas(2).duplica, 1);
          cerca(t.metricas(10).decuplica, 1);
          cerca(t.metricas(2 ** (1 / 12)).duplica, 12, 1e-9);
          cerca(t.metricas(1.08).duplica, 9.006, 1e-3);
        }],
        ['RAZONES y presetDe', () => {
          assert.equal(new Set(t.RAZONES.map(r => r.id)).size, t.RAZONES.length);
          assert.ok(t.RAZONES.every(r => r.valor > 1 && r.valor <= 10));
          assert.equal(t.presetDe(1.5), 'quinta');
          assert.equal(t.presetDe(1.618034), 'aureo');
          assert.equal(t.presetDe(1.7), '');
        }],
        ['fmt: separadores y exponentes', () => {
          assert.equal(t.fmt(1234567), '1.234.567');
          assert.equal(t.fmt(1.5), '1,5');
          assert.equal(t.fmt(1.23456789), '1,23457');
          assert.equal(t.fmt(1234.5678, 3), '1.235');
          assert.equal(t.fmt(2e13), '2,000e+13');
          assert.equal(t.fmt(NaN), '—');
        }],
        ['geometrías: entran en el lienzo y respetan la razón', () => {
          const vs = t.serie(1, 2, 3, 8);
          const e = t.geometriaEscalera(vs);
          assert.ok(e.circulos.every(c => c.x - c.r >= -1e-9 && c.x + c.r <= e.W + 1e-9 && c.y - c.r >= 0));
          cerca(e.circulos[9].r / e.circulos[8].r, 2);
          const g = t.geometriaGrafico([{ vs }], 3, 8, true);
          const ys = g.lineas[0].puntos.map(p => p.y);
          cerca(ys[0] - ys[1], ys[5] - ys[6], 1e-6); // en log, recta: saltos iguales
          assert.ok(g.ty.length >= 2);
          const sp = t.geometriaEspiral(1, 1.618, 2, 6);
          const dist = (p) => Math.hypot(p.x - sp.cx, p.y - sp.cy);
          cerca(dist(sp.puntos[5]) / dist(sp.puntos[4]), 1.618, 1e-9);
          assert.ok(sp.puntos.every(p => p.x >= 0 && p.x <= sp.W && p.y >= 0 && p.y <= sp.H));
        }],
        ['normalizar: rangos y valores por defecto', () => {
          const d = t.normalizar(null);
          assert.equal(d.razones.length, 1);
          assert.equal(d.base, 1);
          const n = t.normalizar({ base: -3, abajo: 99, arriba: 5, razones: [1.5, 0.5, 20, 2, 3, 4, 5], log: true, forma: 'espiral' });
          assert.equal(n.base, 1);
          assert.equal(n.abajo, 3);
          assert.deepEqual(plano(n.razones), [1.5, 2, 3, 4]);
          assert.equal(n.log, true);
          assert.equal(n.forma, 'espiral');
        }],
      ];
    },
  },

  graficador: {
    exportar: ['compilar', 'pasoGrilla', 'escena', 'aSvg', 'ajustarY', 'recordar', 'normalizar', 'aCompartido', 'desdeCompartido', 'VISTA', 'mapeo', 'moverVista', 'vistaValida', 'marcas'],
    pruebas: (t) => {
      const val = (e, x) => t.compilar(e).f(x);
      const cerca = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} != ${b}`);
      const col = { fondo: '#fff', grilla: '#ccc', ejes: '#000', texto: '#666' };
      return [
        ['compilar: precedencia, potencia a derecha y unario', () => {
          assert.equal(val('1 + 2*3', 0), 7);
          assert.equal(val('2^3^2', 0), 512);
          assert.equal(val('-x^2', 3), -9);
          assert.equal(val('2^-1', 0), 0.5);
          assert.equal(val('(1+2)*3', 0), 9);
          assert.equal(val('x**2', 4), 16);
        }],
        ['compilar: multiplicación implícita, constantes y funciones', () => {
          assert.equal(val('2x', 3), 6);
          assert.equal(val('(x+1)(x-1)', 3), 8);
          cerca(val('2pix', 1), 2 * Math.PI);
          cerca(val('sen(x) + cos(0)', Math.PI / 2), 2);
          cerca(val('e^x', 1), Math.E);
          cerca(val('exp(1)', 0), Math.E);
          assert.equal(val('log(100) + ln(1) + log2(8)', 0), 5);
          assert.equal(val('y = 2,5x', 2), 5);
          assert.equal(val('f(x) = x', 7), 7);
          assert.equal(val('1e3', 0), 1000);
          assert.ok(Number.isNaN(val('sqrt(x)', -1)));
        }],
        ['compilar: factorial con gamma', () => {
          assert.equal(val('x!', 5), 120);
          assert.equal(val('0!', 0), 1);
          assert.equal(val('3!^2', 0), 36);
          assert.equal(val('2x!', 3), 12);
          assert.equal(val('-x!', 3), -6);
          assert.equal(val('3!!', 0), 720);
          cerca(val('x!', 0.5), Math.sqrt(Math.PI) / 2);
          cerca(val('x!', -0.5), Math.sqrt(Math.PI));
          cerca(val('gamma(x)', 5), 24);
          assert.ok(Number.isNaN(val('x!', -1)));
          assert.equal(val('x!', 200), Infinity);
          const v = { x0: -4.7, x1: 4, y0: -5, y1: 5 };
          const tramos = t.escena(v, [{ expr: 'x!', color: '#f00', f: t.compilar('x!').f }], 600, 400, col).lineas.filter(l => l.color === '#f00').length;
          assert.equal(tramos, 5); // polos en −1, −2, −3 y −4
        }],
        ['compilar: errores legibles', () => {
          assert.match(t.compilar('sin x').error, /paréntesis/);
          assert.match(t.compilar('(x+1').error, /cerrar/);
          assert.match(t.compilar('x+1)').error, /Sobra/);
          assert.match(t.compilar('foo(x)').error, /No conozco "foo"/);
          assert.match(t.compilar('x+').error, /Falta/);
          assert.equal(t.compilar('  ').ok, false);
        }],
        ['pasoGrilla: 1, 2 o 5 por potencia de 10', () => {
          assert.equal(t.pasoGrilla(0.7), 1);
          assert.equal(t.pasoGrilla(1.5), 2);
          assert.equal(t.pasoGrilla(3), 5);
          assert.equal(t.pasoGrilla(7), 10);
          cerca(t.pasoGrilla(0.003), 0.005);
        }],
        ['escena: corta asíntotas pero no extremos', () => {
          const v = { x0: -5, x1: 5, y0: -5, y1: 5 };
          const curva = (expr) => ({ expr, color: '#f00', f: t.compilar(expr).f });
          const tramos = (expr) => t.escena(v, [curva(expr)], 400, 400, col).lineas.filter(l => l.color === '#f00').length;
          assert.equal(tramos('x^2'), 1);
          assert.equal(tramos('sin(3x)*4'), 1);
          assert.equal(tramos('1/x'), 2);
          assert.equal(tramos('tan(x)'), 5); // asíntotas en ±π/2 y ±3π/2
          assert.equal(tramos('sqrt(x)'), 1);
          const e = t.escena(v, [curva('x')], 400, 400, col);
          assert.ok(e.textos.some(x => x.t === 'y = x'));
        }],
        ['aSvg: escapa texto y arma polilíneas', () => {
          const svg = t.aSvg(t.escena(t.VISTA, [{ expr: 'x<1&', color: '#f00', f: (x) => x }], 200, 125, col), 200, 125, '#fff');
          assert.match(svg, /^<svg/);
          assert.ok(svg.includes('y = x&lt;1&amp;'));
          assert.ok(svg.includes('<polyline'));
        }],
        ['ajustarY: encuadra e ignora asíntotas', () => {
          const [lo, hi] = t.ajustarY([(x) => x * x], { x0: -2, x1: 2 });
          assert.ok(lo < 0 && lo > -1 && hi > 4 && hi < 5);
          const [a, b] = t.ajustarY([(x) => 3], { x0: 0, x1: 1 });
          assert.ok(a < 3 && b > 3);
          assert.equal(t.ajustarY([() => NaN], { x0: 0, x1: 1 }), null);
          const [la, lb] = t.ajustarY([(x) => 10 ** x], { x0: 0, x1: 6, ly: true });
          assert.ok(la > 0 && la < 2 && lb > 5e5 && lb < 1e7);
        }],
        ['recordar, normalizar y link compartido', () => {
          assert.deepEqual(plano(t.recordar(['a', 'b'], 'b')), ['b', 'a']);
          assert.deepEqual(plano(t.recordar(['a'], '  ')), ['a']);
          const d = t.normalizar(null);
          assert.equal(d.curvas.length, 1);
          assert.deepEqual(plano(d.vista), plano(t.VISTA));
          const n = t.normalizar({ curvas: [{ expr: 'x', color: 'rojo' }, null], vista: { x0: 5, x1: 1, y0: 0, y1: 1 } });
          assert.match(n.curvas[0].color, /^#[0-9a-f]{6}$/);
          assert.equal(n.vista.x0, -10);
          const g = t.desdeCompartido(JSON.parse(JSON.stringify(t.aCompartido([{ expr: 'x^2', color: '#123456' }], { x0: -1, x1: 1, y0: -2, y1: 2 }))));
          const r = t.normalizar(g);
          assert.equal(r.curvas[0].expr, 'x^2');
          assert.equal(r.curvas[0].color, '#123456');
          assert.equal(r.vista.y1, 2);
          const l = t.normalizar(t.desdeCompartido({ c: [['x', '#123456']], v: [1, 100, 0.1, 1000, 1, 0] }));
          assert.equal(l.vista.lx, true);
          assert.equal(l.vista.ly, false);
        }],
        ['escalas log: mapeo, zoom, validez y marcas', () => {
          const v = { x0: 1, x1: 1000, y0: 1, y1: 100, lx: true, ly: true };
          const m = t.mapeo(v, 300, 200);
          cerca(m.px(10), 100);
          cerca(m.py(10), 100);
          cerca(m.x(200), 100);
          cerca(m.y(0), 100);
          const z = t.moverVista(v, 300, 200, { k: 0.5 }); // zoom ×2 al centro: x en [10^0.75, 10^2.25]
          cerca(Math.log10(z.x0), 0.75);
          cerca(Math.log10(z.x1), 2.25);
          const p = t.moverVista(v, 300, 200, { dx: 100 }); // una década a la derecha
          cerca(p.x0, 0.1);
          assert.equal(t.vistaValida(v), true);
          assert.equal(t.vistaValida({ ...v, x0: -1 }), false);
          assert.equal(t.vistaValida({ ...v, lx: false, x0: -1 }), true);
          assert.deepEqual(plano(t.normalizar({ vista: { ...v, y0: -5 } }).vista).y0, 0.1);
          const ms = t.marcas(1, 1e6, true, 600, 90).filter(x => !x.menor);
          assert.deepEqual(plano(ms.map(x => x.etiqueta)), ['1', '10', '100', '1000', '10000', '10⁵', '10⁶']);
          assert.ok(t.marcas(1e-12, 1e12, true, 300, 90).length < 10); // muchas décadas: salta de a varias
          assert.ok(t.marcas(2, 3, true, 300, 90).length > 2); // menos de media década: grilla lineal
        }],
        ['escena: en log y se cortan los y ≤ 0', () => {
          const v = { x0: -5, x1: 5, y0: 0.01, y1: 100, ly: true };
          const tramos = t.escena(v, [{ expr: 'x', color: '#f00', f: (x) => x }], 400, 300, col).lineas.filter(l => l.color === '#f00');
          assert.equal(tramos.length, 1);
          assert.ok(tramos[0].pts[0][0] >= 200);
        }],
      ];
    },
  },

  eco: {
    exportar: ['PADS', 'intervalo', 'registrar', 'resumen', 'normalizar'],
    pruebas: (t) => [
      ['PADS: 4 colores con teclas únicas', () => {
        assert.equal(t.PADS.length, 4);
        assert.equal(new Set(t.PADS.flatMap(p => p.teclas)).size, 8);
      }],
      ['intervalo: se acelera y tiene piso', () => {
        assert.ok(t.intervalo(1) > t.intervalo(10));
        assert.equal(t.intervalo(1000), 260);
      }],
      ['registrar: histórico primero lo nuevo, ranking por rondas y antigüedad', () => {
        let e = t.normalizar(null);
        e = t.registrar(e, { f: '2026-01-01T10:00:00Z', r: 5, s: 30 });
        e = t.registrar(e, { f: '2026-01-02T10:00:00Z', r: 0, s: 2 });
        e = t.registrar(e, { f: '2026-01-03T10:00:00Z', r: 5, s: 40 });
        e = t.registrar(e, { f: '2026-01-04T10:00:00Z', r: 9, s: 70 });
        assert.deepEqual(plano(e.historial.map(p => p.r)), [9, 5, 0, 5]);
        assert.deepEqual(plano(e.ranking.map(p => p.f.slice(8, 10))), ['04', '01', '03']);
        for (let i = 0; i < 20; i++) e = t.registrar(e, { f: `2026-02-${String(i + 1).padStart(2, '0')}T00:00:00Z`, r: 1, s: 1 });
        assert.equal(e.ranking.length, 10);
        assert.equal(e.ranking[0].r, 9);
      }],
      ['resumen y normalizar', () => {
        const r = t.resumen([{ f: '2020-01-01', r: 2 }, { f: '2020-01-01', r: 6 }]);
        assert.equal(r.partidas, 2);
        assert.equal(r.mejor, 6);
        assert.equal(r.promedio, 4);
        assert.deepEqual(plano(t.resumen([])), { partidas: 0, mejor: 0, promedio: 0, hoy: 0 });
        const n = t.normalizar({ historial: [{ f: 'x', r: 3, s: 5 }, { f: 'y', r: -1, s: 1 }, null], ranking: 'mal' });
        assert.equal(n.historial.length, 1);
        assert.deepEqual(plano(n.ranking), []);
      }],
    ],
  },

  rueca: {
    exportar: ['NOTAS', 'BORRADORES', 'frecuencia', 'limpiar', 'buscar', 'normalizar'],
    pruebas: (t) => [
      ['NOTAS: escala de do mayor, teclas únicas', () => {
        assert.deepEqual(plano(t.NOTAS.map(n => n.tecla)), ['c', 'd', 'e', 'f', 'g', 'a', 'b', 'C']);
        assert.equal(t.frecuencia(69), 440);
        assert.equal(Math.round(t.frecuencia(72) / t.frecuencia(60)), 2);
      }],
      ['limpiar: respeta la C aguda y baja el resto', () => {
        assert.equal(t.limpiar('E c G D'), 'ecgd');
        assert.equal(t.limpiar('cCxz'), 'cC');
        assert.equal(t.limpiar('abcdef'), 'abcd');
        assert.equal(t.limpiar(null), '');
      }],
      ['buscar: directo, al revés y palíndromo', () => {
        const notas = t.normalizar({ [t.BORRADORES[0]]: 'ecgd', [t.BORRADORES[1]]: 'cddc', otro: 'aaaa' });
        assert.deepEqual(plano(t.buscar('ecgd', notas)), { nombre: t.BORRADORES[0], invertido: false });
        assert.deepEqual(plano(t.buscar('dgce', notas)), { nombre: t.BORRADORES[0], invertido: true });
        assert.deepEqual(plano(t.buscar('cddc', notas)), { nombre: t.BORRADORES[1], invertido: false });
        assert.equal(t.buscar('aaaa', notas), null);
        assert.equal(t.buscar('ecg', notas), null);
        assert.deepEqual(plano(t.normalizar({ [t.BORRADORES[2]]: 'ab' })), {});
      }],
    ],
  },
};

const errores = [];
const herramientas = [];

for (const [slug, caso] of Object.entries(CASOS)) {
  const html = readFileSync(new URL(`${slug}/index.html`, RAIZ), 'utf-8');
  if (!html.includes('__PURE_START__')) {
    errores.push(`${slug}: tiene pruebas registradas pero no marca un bloque __PURE_START__`);
    continue;
  }
  if ((html.match(/__PURE_START__/g) || []).length !== (html.match(/__PURE_END__/g) || []).length) {
    errores.push(`${slug}: __PURE_START__ sin su __PURE_END__`);
    continue;
  }
  const bloque = html.match(/\/\/ __PURE_START__[\s\S]*?\/\/ __PURE_END__/);
  if (!bloque) {
    errores.push(`${slug}: no se pudo extraer el bloque __PURE_START__`);
    continue;
  }

  let api;
  try {
    const contexto = createContext({ crypto: webcrypto, console, URLSearchParams });
    const codigo = `${bloque[0]}\n;globalThis.__pure = { ${caso.exportar.join(', ')} };`;
    runInContext(codigo, contexto, { filename: `${slug}/index.html` });
    api = contexto.__pure;
  } catch (error) {
    errores.push(`${slug}: el bloque puro no se evalúa (${error.message})`);
    continue;
  }

  herramientas.push(slug);
  for (const [descripcion, prueba] of caso.pruebas(api)) {
    try {
      prueba();
    } catch (error) {
      errores.push(`${slug}: ${descripcion} -> ${error.message}`);
    }
  }
}

// Ningún bloque marcado puede quedar sin pruebas.
for (const entrada of readdirSync(RAIZ_PATH, { withFileTypes: true })) {
  if (!entrada.isDirectory()) continue;
  let html = '';
  try {
    html = readFileSync(join(RAIZ_PATH, entrada.name, 'index.html'), 'utf-8');
  } catch {
    continue;
  }
  if (html.includes('__PURE_START__') && !CASOS[entrada.name]) {
    errores.push(`${entrada.name}: bloque __PURE_START__ sin pruebas registradas en scripts/test-pure.mjs`);
  }
}

if (errores.length) {
  for (const error of errores) console.error(`FALTA: ${error}`);
  process.exit(1);
}

console.log(`OK: pruebas puras en ${herramientas.length} herramientas (${herramientas.join(', ')})`);
