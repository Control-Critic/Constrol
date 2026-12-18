-- Tempo para zerar (IGDB game_time_to_beats) + índice R$/hora nas promoções.
-- Aplicar no Supabase (SQL editor) antes de publicar o front que usa as colunas.
-- Tempos em segundos, como a API do IGDB entrega: direto (hastily), normal (normally), 100% (completely).

alter table public.games add column if not exists tempo_direto_seg integer check (tempo_direto_seg is null or tempo_direto_seg > 0);
alter table public.games add column if not exists tempo_normal_seg integer check (tempo_normal_seg is null or tempo_normal_seg > 0);
alter table public.games add column if not exists tempo_completo_seg integer check (tempo_completo_seg is null or tempo_completo_seg > 0);
alter table public.games add column if not exists tempo_votos integer not null default 0; -- nº de registros no IGDB (confiabilidade)

-- Promoções com R$/hora calculado no banco: permite ordenar/filtrar no servidor (paginação correta).
-- security_invoker: respeita o RLS de deals/games de quem consulta.
create or replace view public.deals_valor
with (security_invoker = true) as
select d.*,
  g.slug as game_slug, g.title as game_title, g.cover_url as game_cover_url,
  g.igdb_rating_count as game_igdb_rating_count, g.avg_rating as game_avg_rating,
  g.reviews_count as game_reviews_count,
  coalesce(g.tempo_normal_seg, g.tempo_direto_seg) as tempo_seg,
  case when d.price_cents > 0 and coalesce(g.tempo_normal_seg, g.tempo_direto_seg) between 720 and 7200000
       then round(d.price_cents * 3600.0 / coalesce(g.tempo_normal_seg, g.tempo_direto_seg))::integer
  end as centavos_por_hora
from public.deals d
join public.games g on g.id = d.game_id;

grant select on public.deals_valor to anon, authenticated;
