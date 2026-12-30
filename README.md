# Artefatos

> **Vai continuar o trabalho em outra conta ou outra IA?** Comece pela pasta [`handoff/`](handoff/LEIA-ME.md).

Plataforma privada para guardar, rodar e editar os artefatos que você cria no Claude.

- **Importar** HTML de arquivo único ou componentes React (.jsx/.tsx): colando o código ou arrastando arquivos.
- **Biblioteca** com busca (sem diferenciar acentos) e tags.
- **Executar com segurança**: cada artefato roda num iframe isolado, em outra origem, sem acesso à sua sessão, aos seus cookies nem à rede.
- **Salvar alterações** com histórico de versões: abrir, restaurar ou baixar qualquer versão.
- **Dados do artefato** (localStorage, `window.storage`, `window.claude.use("db")`) ficam guardados na plataforma e voltam quando você abre de novo.
- **Sem IA dentro do site**: as mudanças são feitas nas conversas com as IAs (Claude, ChatGPT, Gemini) e entram aqui como versão nova.

## Segurança

- `worker.ts` + `lib/firewall.ts`: filtro antes do site (varreduras, ferramentas de ataque, pedidos de outros sites, limite por minuto) e cabeçalhos de proteção.
- `proxy.ts`: sessão obrigatória e CSP com `nonce` por pedido. Script de terceiros não roda nas páginas do site.
- Senha: 8 erros por endereço a cada 15 minutos, contados no banco. Aparelho que já entrou conta à parte, para ninguém trancar a dona do site.
- `/seguranca`: Google Authenticator, últimos acessos e "Sair dos outros aparelhos".
- Artefato criado a partir de 29/12/2026 pede permissão antes de usar o Google (`lib/permissoes.ts`).

## Rodar no seu computador

Precisa do Node.js 20 ou mais novo.

```bash
npm install
cp .env.example .env.local   # defina APP_PASSWORD (ou o login Google)
npm run dev
```

Abra http://localhost:3000. Sem Supabase configurado, tudo fica em arquivos na pasta `data/` (faça backup dela).
Sem `APP_PASSWORD`, em desenvolvimento a plataforma abre sem senha; em produção ela se recusa a funcionar.

## Hospedar online (Vercel + Supabase, grátis)

Siga o passo a passo em [`docs/colocar-no-ar.md`](docs/colocar-no-ar.md). Em resumo:
Supabase para os dados, Google Cloud só para o botão "Entrar com Google", e Vercel para o site,
com um segundo endereço `*-run.vercel.app` só para rodar os artefatos.

## Login

- **Entrar com Google**: só os e-mails em `ALLOWED_EMAILS` entram.
- **Senha única** (`APP_PASSWORD`): opcional, útil no computador ou como reserva.
- A sessão vale **1h30** e termina antes se a última aba do site for fechada. Vencida com a página aberta, a tela tranca e a página segue por trás. Tirar um e-mail
  da lista derruba a sessão dele na hora.

## Backup

O botão **Baixar backup** (no topo) baixa um `.json` com todos os artefatos, todas as versões (código)
e os dados salvos por cada artefato.

## Segurança da execução

| Camada | O que faz |
|---|---|
| Origem separada | O artefato é carregado de `NEXT_PUBLIC_RUNNER_ORIGIN`, que só serve `/run/shell`. |
| iframe `sandbox` sem `allow-same-origin` | O artefato fica com origem opaca: não lê cookies, storage nem a página pai. |
| CSP rígida (`/run/shell`) | `connect-src 'none'`: nada de fetch/XHR/WebSocket. Scripts e estilos só de CDNs conhecidas (cdnjs, jsdelivr, unpkg, esm.sh, Tailwind, jQuery) e Google Fonts. |
| Ponte por `MessagePort` | Só a página da plataforma fala com o servidor. O artefato pede (salvar dado) e a plataforma decide. |
| Login | Google (só e-mails autorizados) ou senha; cookie `httpOnly` assinado que vence em 1h30; rotas que mudam dados recusam outras origens. |

Limitações conhecidas: imagens e mídia podem vir de qualquer `https` (para não quebrar artefatos), então uma URL de imagem
poderia levar dados do próprio artefato para fora. Links externos abrem em nova aba.

## Compatibilidade com artefatos do Claude

O shim (`lib/runner/shim.ts`) recria fora do claude.ai:

| API | Situação |
|---|---|
| `localStorage` / `sessionStorage` | ✅ localStorage persiste na plataforma; sessionStorage só na sessão |
| `window.storage.get/set/delete/list` | ✅ persiste na plataforma |
| `window.claude.complete(prompt)` | ❌ sem IA no site: o artefato recebe "não disponível" |
| `window.claude.use("db")` (`doc().set/get/update/onSnapshot`) | ✅ persiste na plataforma |
| `window.claude.use("sample")` | ❌ sem IA no site: recebe "não disponível" |
| `window.claude.use("mcp")`, `use("assets")` | ❌ ainda não: o artefato recebe "não disponível" e entra no modo dele sem conector |

Testado com *Hub da Aline* (funciona, inclusive salvando os perfis) e *Dashboard de Cursos / sala5* (abre em modo leitura,
porque depende do conector do Google Sheets).

## Estrutura

```
app/                 páginas (biblioteca, importar, editor, tela cheia, login) e rotas de API
app/run/shell        página vazia servida na origem dos artefatos, com a CSP
components/runner    iframe + ponte com o servidor
lib/store            persistência: arquivos locais ou Supabase (mesma interface)
lib/runner           shim de window.claude, montagem do documento e CSP
lib/auth.ts, lib/google.ts  sessão e login com Google
docs/                guia para colocar no ar
supabase/migrations  esquema do banco
```

## Testes

```bash
npm test                 # testes de unidade
npx tsc --noEmit         # tipos
# ponta a ponta (com o servidor rodando e Playwright instalado):
BASE=http://localhost:3000 PASSWORD=suasenha node scripts/e2e.mjs caminho/artefato.html
```

## Trava de versão, segredo do site e cópia de segurança

- **Salvar uma versão pela API** exige `base`, o número da versão de onde o código partiu:
  `POST /api/artifacts/<id>/versions` com `{code, base, message}`. Sem `base`, a resposta é 428. Se outra versão já
  foi salva depois da `base`, a resposta é 409 com `{atual}` e nada muda: baixe a atual, junte a sua parte e salve
  de novo. Não repita com o número novo sem juntar o código.
- **Separar o segredo da senha:** crie `SESSION_SECRET` (texto aleatório de 40 ou mais caracteres) como variável
  secreta do Worker `sielskis-workspace`. A Aline entra de novo uma vez. A chave do Authenticator e a conexão com o
  Google são regravadas com o segredo novo na primeira leitura; só troque `APP_PASSWORD` depois de entrar com o
  código do aplicativo e de abrir o Gmail no Painel uma vez. Não apague nem troque `SESSION_SECRET` depois disso.
- **Cópia de segurança completa** em `/copia`: o navegador monta um `.zip` com páginas, versões, dados e fotos, e a
  mesma página restaura o que faltar. Ela pode salvar em uma pasta escolhida (como a do iCloud Drive) ou no Google
  Drive, com a permissão `drive.file`, que só alcança os arquivos criados pelo site. `/api/backup` continua existindo, sem as fotos.
