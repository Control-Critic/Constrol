// Links de parceiro (afiliados): Nuuvem, Amazon e Mercado Livre.
//
// COMO ATIVAR quando um cadastro for aprovado — preencher SÓ aqui:
// - amazon:        id = tag de associado (ex.: 'controlcritic-20'). O link ganha ?tag=<id>.
// - nuuvem:        id = identificador Rakuten e modelo = link de rastreio que a Rakuten gerar,
//                  trocando o endereço de destino por {url} e o identificador por {id}.
//                  Ex.: 'https://click.linksynergy.com/deeplink?id={id}&mid=<MID>&murl={url}'
// - mercado_livre: id = identificador do programa e modelo = formato de link que o
//                  Mercado Livre fornecer, com {url} no lugar do endereço de destino.
//
// Enquanto id estiver vazio, o botão leva ao link normal da loja, sem selo de
// parceiro e sem nenhuma comissão. Nenhum ID é inventado aqui.
//
// REGRA DA CASA: a ordem das ofertas é SEMPRE pelo menor preço (ou pelo critério
// que a pessoa escolheu na tela), nunca pela comissão. Ver transparencia.html.

export const AFILIADOS = {
  nuuvem: { nome: 'Nuuvem', id: 'wsDudtA714Y', modelo: 'https://click.linksynergy.com/deeplink?id={id}&mid=46796&murl={url}' },
  amazon: { nome: 'Amazon', id: '', modelo: '' },
  mercado_livre: { nome: 'Mercado Livre', id: '', modelo: '' },
};

// Lojas reconhecidas para medir clique de saída (mesmo sem afiliado).
// slug -> nomes/hosts que identificam a loja num deal ou numa URL.
const LOJAS = {
  nuuvem: { nome: 'Nuuvem', termos: ['nuuvem'] },
  amazon: { nome: 'Amazon', termos: ['amazon'] },
  mercado_livre: { nome: 'Mercado Livre', termos: ['mercado livre', 'mercadolivre'] },
  steam: { nome: 'Steam', termos: ['steam'] },
  playstation: { nome: 'PlayStation', termos: ['playstation', 'ps store', 'psn'] },
  xbox: { nome: 'Xbox', termos: ['xbox'] },
  nintendo: { nome: 'Nintendo', termos: ['nintendo', 'eshop'] },
};

const normalizar = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

// Descobre a loja pelo nome exibido ("Mercado Livre") ou pelo endereço do link.
export function lojaDaOferta(url, nomeLoja) {
  let host = '';
  try { host = new URL(url).hostname; } catch { /* link inválido: usa só o nome */ }
  const texto = normalizar(`${nomeLoja || ''} ${host}`);
  for (const [slug, loja] of Object.entries(LOJAS)) {
    if (loja.termos.some((t) => texto.includes(t))) return slug;
  }
  return null;
}

// Transforma o link da loja em link de parceiro quando o cadastro estiver ativo.
// Devolve { url, parceiro, loja }: sem ID preenchido, url é a original e parceiro=false.
export function linkAfiliado(url, nomeLoja, config = AFILIADOS) {
  const loja = lojaDaOferta(url, nomeLoja);
  const original = { url, parceiro: false, loja };
  const cfg = loja ? config?.[loja] : null;
  if (!url || !cfg?.id) return original;
  if (cfg.modelo) {
    if (!cfg.modelo.includes('{url}')) return original; // modelo sem destino: não arrisca link quebrado
    return { url: cfg.modelo.replaceAll('{id}', encodeURIComponent(cfg.id)).replaceAll('{url}', encodeURIComponent(url)), parceiro: true, loja };
  }
  if (loja === 'amazon') {
    try {
      const u = new URL(url);
      u.searchParams.set('tag', cfg.id);
      return { url: u.toString(), parceiro: true, loja };
    } catch { return original; }
  }
  return original; // Nuuvem/Mercado Livre precisam do modelo do programa, não só do ID
}

// Selo exibido ao lado do botão quando o link é de parceiro (transparência).
export const seloParceiro = (parceiro) => parceiro
  ? ' <span class="tag" title="Se você comprar por este link, o Control Critic pode receber uma comissão da loja, sem custo extra para você. Veja a página de transparência.">link de parceiro</span>'
  : '';

// rel correto: link de parceiro é "sponsored" para buscadores; link comum, não.
export const relLoja = (parceiro) => parceiro ? 'noopener sponsored' : 'noopener noreferrer';

// Evento agregado de clique de saída por loja (contar_evento/metric_daily).
// Só a loja, nunca o jogo, a URL ou quem clicou. Lojas fora da lista viram "outra".
export const eventoCliqueLoja = (loja) => `clique_loja_${LOJAS[loja] ? loja : 'outra'}`;

// Ordenação das ofertas: menor preço primeiro, sem preço por último.
// Comissão nunca entra no critério — esta função nem sabe se há afiliado.
export function ordenarPorPreco(ofertas) {
  return [...(ofertas || [])].sort((a, b) => {
    const pa = a?.price_cents, pb = b?.price_cents;
    if (pa == null && pb == null) return 0;
    if (pa == null) return 1;
    if (pb == null) return -1;
    return pa - pb;
  });
}
