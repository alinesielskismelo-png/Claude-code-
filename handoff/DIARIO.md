# Diário de passagens

Uma linha por etapa concluída ou troca de conta. A mais recente fica **em cima**.
Formato: `DD/MM/AAAA HHh — Quem (conta) — O que foi feito — Próximo passo`

- 16/12/2026 15h — Claude (conta principal) — Site NO AR no Cloudflare Workers: https://sielskis-workspace.alinesielskismelo.workers.dev (artefatos em https://sielskis-run.alinesielskismelo.workers.dev). Publica sozinho a partir da branch claude/project-thread-79uifr. Conferido com a Aline: login, Painel, Agenda, fotos e Gmail. Gmail agora busca conversas em lotes (limite de 50 pedidos por chamada no Cloudflare grátis). Alerta: Supabase passou da cota de "saída em cache" (11,66/5 GB); carência até 11/01/2027. — Próximo: ok da Aline para juntar o PR #19 na main; acompanhar o Supabase; se preciso, fotos no R2.
- 16/12/2026 — Claude (conta principal) — A Vercel pausou o site (passou de 10 GB de transferência em 15/12). Branch claude/project-thread-79uifr reduz o consumo: Gmail no máximo 1 consulta por minuto e parado com a aba escondida; código dos painéis guardado no navegador (só baixa de novo quando sai versão nova); dados dos artefatos baixam só o que mudou (?since=); fotos com cache na CDN; fotos e runner fora do proxy. — Próximo: ok da Aline para enviar a branch e juntar; depois levar o site para o Cloudflare Workers (Vercel como reserva).
- 25/11/2026 — Claude (conta principal) — Site no ar e conferido: https://sielskis-workspace.vercel.app (página de senha abre) e https://sielskis-workspace-run.vercel.app. Nome "Sielskis Workspace" aplicado no site. — Próximo: Aline testar a senha e importar os artefatos; depois login com Google.
- 24/11/2026 — Claude (conta principal) — Vercel publicada (chave e senha coladas pela Aline, segundo endereço criado). — Próximo: testar.
- 23/11/2026 18h — Claude (conta principal) — Criado o pacote de passagem (pasta handoff/). Site: Supabase criado, Vercel aguardando a Aline colar a chave e criar a senha. — Próximo: publicar na Vercel e testar.
