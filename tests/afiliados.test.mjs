import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AFILIADOS, lojaDaOferta, linkAfiliado, seloParceiro, relLoja, eventoCliqueLoja, ordenarPorPreco } from '../js/afiliados.js';

test('afiliados: Nuuvem ativa vira link de parceiro; Amazon/ML sem ID seguem originais', () => {
  assert.notEqual(AFILIADOS.nuuvem.id, '');
  assert.equal(AFILIADOS.amazon.id, '');
  assert.equal(AFILIADOS.mercado_livre.id, '');
  const r = linkAfiliado('https://www.nuuvem.com/br-pt/item/jogo', 'Nuuvem');
  assert.equal(r.parceiro, true);
  assert.equal(r.loja, 'nuuvem');
  assert.equal(r.url, 'https://click.linksynergy.com/deeplink?id=' + AFILIADOS.nuuvem.id + '&mid=46796&murl=' + encodeURIComponent('https://www.nuuvem.com/br-pt/item/jogo'));
  assert.match(seloParceiro(r.parceiro), /link de parceiro/);
  assert.equal(relLoja(r.parceiro), 'noopener sponsored');
  const am = linkAfiliado('https://www.amazon.com.br/dp/B000', 'Amazon');
  assert.deepEqual(am, { url: 'https://www.amazon.com.br/dp/B000', parceiro: false, loja: 'amazon' });
  assert.equal(seloParceiro(am.parceiro), '');
  assert.equal(relLoja(am.parceiro), 'noopener noreferrer');
});

test('afiliados: reconhece loja por nome e por host', () => {
  assert.equal(lojaDaOferta('https://www.amazon.com.br/dp/B000', null), 'amazon');
  assert.equal(lojaDaOferta('https://produto.mercadolivre.com.br/MLB-1', null), 'mercado_livre');
  assert.equal(lojaDaOferta('https://exemplo.com/jogo', 'Mercado Livre'), 'mercado_livre');
  assert.equal(lojaDaOferta('https://store.steampowered.com/app/1', 'Steam'), 'steam');
  assert.equal(lojaDaOferta('https://loja-desconhecida.com/x', 'Outra Loja'), null);
});

test('afiliados: Amazon ganha tag; Nuuvem/ML usam o modelo do programa', () => {
  const cfg = {
    amazon: { id: 'tag-20', modelo: '' },
    nuuvem: { id: 'abc', modelo: 'https://click.exemplo/deeplink?id={id}&murl={url}' },
    mercado_livre: { id: 'xyz', modelo: '' },
  };
  const am = linkAfiliado('https://www.amazon.com.br/dp/B000?th=1', 'Amazon', cfg);
  assert.equal(am.parceiro, true);
  assert.match(am.url, /tag=tag-20/);
  assert.equal(relLoja(am.parceiro), 'noopener sponsored');
  assert.match(seloParceiro(am.parceiro), /link de parceiro/);

  const nu = linkAfiliado('https://www.nuuvem.com/item/jogo', 'Nuuvem', cfg);
  assert.equal(nu.parceiro, true);
  assert.equal(nu.url, 'https://click.exemplo/deeplink?id=abc&murl=' + encodeURIComponent('https://www.nuuvem.com/item/jogo'));

  // Sem modelo, Nuuvem/ML não inventam formato: link comum, sem selo.
  const ml = linkAfiliado('https://www.mercadolivre.com.br/p/MLB1', 'Mercado Livre', cfg);
  assert.equal(ml.parceiro, false);
  // Modelo sem {url} também não é usado (evita link quebrado).
  const quebrado = linkAfiliado('https://www.nuuvem.com/item/jogo', 'Nuuvem', { nuuvem: { id: 'abc', modelo: 'https://click.exemplo/?id={id}' } });
  assert.equal(quebrado.parceiro, false);
});

test('afiliados: evento de clique por loja e ordenação por menor preço', () => {
  assert.equal(eventoCliqueLoja('nuuvem'), 'clique_loja_nuuvem');
  assert.equal(eventoCliqueLoja('mercado_livre'), 'clique_loja_mercado_livre');
  assert.equal(eventoCliqueLoja(null), 'clique_loja_outra');
  const ofertas = [{ store: 'Amazon', price_cents: 5000 }, { store: 'Steam', price_cents: 2000 }, { store: 'Nuuvem', price_cents: null }, { store: 'Xbox', price_cents: 3500 }];
  assert.deepEqual(ordenarPorPreco(ofertas).map((o) => o.store), ['Steam', 'Xbox', 'Amazon', 'Nuuvem']);
  assert.equal(ofertas[0].store, 'Amazon'); // não mexe no array original
});
