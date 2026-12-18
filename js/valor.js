// Índice "R$ por hora de jogo": preço atual dividido pelo tempo médio para zerar.
// Funções puras (testáveis sem rede). Tempo vem do IGDB (game_time_to_beats, em segundos):
// hastily = direto aos créditos, normally = com extras, completely = 100%.
// Usamos "normally" como referência (o jogador comum) e caímos para "hastily" sem ele.

export function horasParaZerar(jogo) {
  const seg = Number(jogo?.tempo_normal_seg) > 0 ? Number(jogo.tempo_normal_seg)
    : Number(jogo?.tempo_direto_seg) > 0 ? Number(jogo.tempo_direto_seg) : null;
  if (!seg) return null;
  const horas = seg / 3600;
  // Fora de 0,2h–2000h é dado quebrado (ex.: jogo infinito cadastrado errado): não exibir índice enganoso
  return horas >= 0.2 && horas <= 2000 ? horas : null;
}

// Retorna centavos por hora (inteiro) ou null sem preço/tempo confiáveis.
export function centavosPorHora(precoCents, jogo) {
  const horas = horasParaZerar(jogo);
  if (!horas || !(Number(precoCents) > 0)) return null;
  return Math.round(Number(precoCents) / horas);
}

export const formatarPorHora = (centavos) => centavos == null ? null
  : `${(centavos / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}/hora`;

export const formatarHoras = (horas) => horas == null ? null
  : horas < 1 ? `${Math.round(horas * 60)} min` : `~${Math.round(horas)}h`;

// Selo qualitativo: ajuda a decidir sem fazer conta. Limiares em centavos/hora.
export function seloValor(centavos) {
  if (centavos == null) return null;
  if (centavos <= 100) return { texto: '💎 Vale cada centavo', nivel: 'otimo' };       // até R$ 1/h
  if (centavos <= 300) return { texto: '✅ Ótimo custo-benefício', nivel: 'bom' };      // até R$ 3/h
  if (centavos <= 800) return { texto: '😐 Preço justo pelo tamanho', nivel: 'medio' }; // até R$ 8/h
  return { texto: '💸 Caro pelo tamanho', nivel: 'caro' };
}
