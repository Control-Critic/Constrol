# Medição e SEO — como ligar o que falta

Estado em 18/12/2026: o site **já tem contadores próprios** agregados e privacy-friendly
(`metric_daily` + `contar_evento`, painel Admin → Métricas). Não havia analytics de
terceiros nem Search Console. O código já está pronto para os dois; faltam só as contas.

## 1. Contadores próprios (já funcionam, só aplicar a migração)

A migração `supabase/migrations/20261218_12_metricas_paginas_origem.sql`:
- corrige os eventos de clipe (`clipes_ligou`, `clipe_salvo`, `clipe_postado`), que eram
  disparados pelo front mas descartados em silêncio pela constraint antiga;
- libera `pagina_*` (página pública visitada, sem parâmetros) e `origem_*`
  (instagram/google/discord/whatsapp/youtube/tiktok/outra/direta, pela visita do dia).

Aplicar no Supabase (SQL Editor ou CLI) junto com o deploy do front. Sem a migração,
os eventos novos são ignorados em silêncio (nada quebra).

Dica de uso: nos links do Instagram/WhatsApp, use `?utm_source=instagram` (ou
`whatsapp`, `discord`, `youtube`, `tiktok`) para a origem ficar exata.

## 2. Umami Cloud (analytics externo gratuito, opcional)

Para enxergar páginas mais vistas, referrers e dispositivos sem cookies:

1. Crie a conta gratuita em https://cloud.umami.is
2. Adicione o site `control-critic.netlify.app`
3. Copie o **Website ID** e cole em `UMAMI_WEBSITE_ID` no `js/config.js`
4. Deploy. O script só carrega com o ID preenchido e respeita "Não rastrear"/GPC.
   A CSP (report-only) já libera `cloud.umami.is`.

## 3. Google Search Console (grátis, essencial para SEO)

1. Acesse https://search.google.com/search-console e adicione a propriedade
   `https://control-critic.netlify.app/` (prefixo de URL).
2. Verifique por **tag HTML**: o Google mostra uma meta
   `<meta name="google-site-verification" content="...">`. Cole essa linha no
   `<head>` do `index.html` (logo depois do `<title>`), faça deploy e clique em
   "Verificar". (Não invente o código: ele é único da conta.)
3. Em **Sitemaps**, envie `sitemap.xml` (já existe e é dinâmico:
   páginas + até 5.000 jogos + comunidades e listas públicas).
4. Acompanhe em **Desempenho** quais buscas trazem cliques e em **Páginas**
   o que foi indexado. Repita no Bing Webmaster Tools (importa do Google).

Quando o domínio próprio (`controlcritic.com.br`) entrar, crie a propriedade de
domínio no Search Console e atualize canonical/OG/sitemap/robots para o novo endereço.

## O que já estava bom (não mexer sem motivo)

- Title/description/OG/canonical nas páginas públicas; `noindex` nas privadas.
- Edge function `previa.js`: título/OG/JSON-LD dinâmicos por jogo/perfil/comunidade
  para robôs (WhatsApp, Discord, Google), com nota agregada só quando há avaliações reais.
- Sitemap dinâmico + robots.txt apontando para ele.
- JSON-LD WebSite/Organization na home e VideoGame na página do jogo.
