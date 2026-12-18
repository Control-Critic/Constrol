import { test } from 'node:test';
import assert from 'node:assert/strict';
import { horasParaZerar, centavosPorHora, formatarPorHora, formatarHoras, seloValor } from '../js/valor.js';

test('R$/hora: usa tempo normal, cai para direto, rejeita dado quebrado', () => {
  assert.equal(horasParaZerar({ tempo_normal_seg: 36000, tempo_direto_seg: 18000 }), 10);
  assert.equal(horasParaZerar({ tempo_direto_seg: 18000 }), 5);
  assert.equal(horasParaZerar({}), null);
  assert.equal(horasParaZerar({ tempo_normal_seg: 60 }), null);          // 1 min: quebrado
  assert.equal(horasParaZerar({ tempo_normal_seg: 3600 * 5000 }), null); // infinito: quebrado
  assert.equal(centavosPorHora(5990, { tempo_normal_seg: 36000 }), 599); // R$ 59,90 / 10h
  assert.equal(centavosPorHora(0, { tempo_normal_seg: 36000 }), null);   // grátis não tem índice
  assert.equal(centavosPorHora(null, { tempo_normal_seg: 36000 }), null);
});

test('R$/hora: formatação e selo', () => {
  assert.equal(formatarPorHora(599), 'R$ 5,99/hora');
  assert.equal(formatarPorHora(null), null);
  assert.equal(formatarHoras(0.5), '30 min');
  assert.equal(formatarHoras(42.4), '~42h');
  assert.equal(seloValor(80).nivel, 'otimo');
  assert.equal(seloValor(250).nivel, 'bom');
  assert.equal(seloValor(700).nivel, 'medio');
  assert.equal(seloValor(2000).nivel, 'caro');
  assert.equal(seloValor(null), null);
});

import { temposParaLinha } from '../lib/igdb.mjs';
test('IGDB game_time_to_beats -> colunas de tempo', () => {
  assert.deepEqual(temposParaLinha({ hastily: 18000, normally: 36000, completely: 72000, count: 42 }),
    { tempo_direto_seg: 18000, tempo_normal_seg: 36000, tempo_completo_seg: 72000, tempo_votos: 42 });
  assert.deepEqual(temposParaLinha({}), { tempo_direto_seg: null, tempo_normal_seg: null, tempo_completo_seg: null, tempo_votos: 0 });
});
