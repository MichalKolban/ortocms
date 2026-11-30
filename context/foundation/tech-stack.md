---
starter_id: next
package_manager: npm
project_name: orto-cms
hints:
  language_family: js
  team_size: solo
  deployment_target: vercel
  ci_provider: github-actions
  ci_default_flow: auto-deploy-on-merge
  bootstrapper_confidence: verified
  path_taken: custom
  quality_override: false
  self_check_answers:
    typed: true
    from_official_starter: true
    conventions: true
    docs_current: true
    can_judge_agent: false
  has_auth: true
  has_payments: true
  has_realtime: false
  has_ai: false
  has_background_jobs: false
---

## Dlaczego ten stos

Next.js z App Router i TypeScript jest najsilniejszym dopasowaniem dla orto CMS: solo developer, 3 tygodnie po godzinach, auth (panel CMS) + płatności (Stripe webhook), TypeScript + Supabase + mainstream. Trzy kluczowe czynniki: po pierwsze, bootstrapper_confidence jest verified — scaffolding był uruchamiany end-to-end, więc krok /10x-bootstrapper przejdzie płynnie. Po drugie, Next.js jest najpopularniejszym React meta-frameworkiem w danych treningowych AI — agent popełni mniej błędów i szybciej zakoduje logikę domenową. Po trzecie, server actions + API routes w App Router to czysty wzorzec dla handlera webhooka Stripe (dekrement miejsc → zapis uczestnika → email przez Resend) bez komplikacji edge runtime. Supabase dołącza się przez oficjalny adapter @supabase/ssr. Deployment na Vercel to natywna kombinacja — preview deployments z każdego PR i automatyczny deploy po merge do main przez GitHub Actions.
