-- Medição de crescimento (18/12/2026): libera contadores que o front já disparava e novos agregados.
-- Problema corrigido: clipes_ligou/clipe_salvo/clipe_postado eram disparados por js/chamada-ui.js,
-- mas não estavam na lista permitida e eram descartados em silêncio pela check constraint.
-- Novos: pagina_* (qual página pública recebe visita, sem parâmetros) e origem_* (de onde a visita
-- do dia veio, só a categoria: instagram/google/discord/whatsapp/youtube/tiktok/outra/direta).
-- Continua sem usuário, IP, URL com parâmetros ou qualquer identificador. Idempotente.

alter table public.metric_daily drop constraint if exists metric_daily_evento_check;
alter table public.metric_daily add constraint metric_daily_evento_check
  check (evento in ('visita','clique_cadastro','cadastro_inicio','cadastro_enviado','onboarding_fim','grupo_criado','call_entrou','instalou_app','clipes_ligou','clipe_salvo','clipe_postado','pagina_inicio','pagina_jogos','pagina_jogo','pagina_promocoes','pagina_novidades','pagina_comunidades','pagina_comunidade','pagina_feed','pagina_perfil','pagina_lista','pagina_outra','origem_instagram','origem_google','origem_discord','origem_whatsapp','origem_youtube','origem_tiktok','origem_outra','origem_direta'));
