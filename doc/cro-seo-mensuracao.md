# CRO Contfy — SEO, velocidade e mensuração

## Google Ads
Importar negativas de `doc/cro-google-ads-palavras-negativas.txt` na conta.

## Search Console
Filtrar consultas contendo `curso` e ajustar landing/negativas.

## GA4 — eventos customizados
- `click_whatsapp_cta` (parâmetro `placement`, opcional `hero_variant`)
- `select_journey_card` (`journey_id`)
- `view_pricing_section`
- `generate_lead_form` (`necessidade`)
- `click_client_portal` (`placement`)
- `ab_exposure` (`hero_variant`, `whatsapp_variant`)

Marcar `click_whatsapp_cta` e `generate_lead_form` como conversões.

## Testes A/B (automáticos no site)
- **Hero:** variantes `a` (velocidade/humano) vs `b` (troca grátis + preço) — `localStorage` `contfy_ab_hero_v1`
- **WhatsApp mobile:** `direct` vs `selector` (mini-seletor CNPJ) — `contfy_ab_whatsapp_v1`

## Prerender / SSR (próximo passo infra)
Site ainda é SPA Angular. Mitigações atuais: `noscript` em `index.site.html`, meta title/description, JSON-LD via `SeoService`.
Recomendado: prerender rotas `/`, `/planos`, `/abrir-empresa`, `/mudar-contador`, `/migrar-mei` no pipeline de deploy.

## Perfil Google
Preencher `SITE.googleBusinessProfileUrl` em `site.constants.ts` para exibir “Ver avaliações no Google” no hero.