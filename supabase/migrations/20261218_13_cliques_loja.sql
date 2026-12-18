-- Cliques de saída por loja (18/12/2026): botões de preço/promoção passam a contar
-- clique_loja_<loja> (nuuvem/amazon/mercado_livre/steam/playstation/xbox/nintendo/outra)
-- pelo mesmo contador agregado metric_daily/contar_evento. Só o total por loja por dia:
-- sem usuário, IP, jogo ou URL. Idempotente. NÃO aplicada automaticamente: rodar no
-- SQL Editor do Supabase quando for ativar a medição (antes disso, os eventos novos
-- são simplesmente ignorados pela check constraint, sem erro para o visitante).

alter table public.metric_daily drop constraint if exists metric_daily_evento_check;
alter table public.metric_daily add constraint metric_daily_evento_check
  check (evento in ('visita','clique_cadastro','cadastro_inicio','cadastro_enviado','onboarding_fim','grupo_criado','call_entrou','instalou_app','clipes_ligou','clipe_salvo','clipe_postado','pagina_inicio','pagina_jogos','pagina_jogo','pagina_promocoes','pagina_novidades','pagina_comunidades','pagina_comunidade','pagina_feed','pagina_perfil','pagina_lista','pagina_outra','origem_instagram','origem_google','origem_discord','origem_whatsapp','origem_youtube','origem_tiktok','origem_outra','origem_direta','clique_loja_nuuvem','clique_loja_amazon','clique_loja_mercado_livre','clique_loja_steam','clique_loja_playstation','clique_loja_xbox','clique_loja_nintendo','clique_loja_outra'));
