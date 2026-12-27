# Arquitetura & Regras Técnicas — OmniKey (v1)

> **Status:** Congelada para v1 (`2026-12-12`) · **Detalhamento completo e passo a passo em [PLANO-FUNDACAO.md](./PLANO-FUNDACAO.md)**

---

## 1. Visão Geral e Stack

O **OmniKey** é uma aplicação web local (`localhost`) com separação estrita entre interface e regras de negócio, empacotada em monorepo com **npm workspaces** e pronta para execução via Docker Compose.

- **Back-end:** **NestJS 11 + TypeScript 5.x** (`:3001`) — stack dominada pelo autor, com arquitetura modular, DI, pipes de validação e guards nativos.
- **Front-end:** **Nuxt 4 (Vue 3) em modo SPA (`ssr: false`) + Nuxt UI + Tailwind + Pinia + Zod** (`:3000`) — entrega DX e roteamento organizados sem nunca renderizar ou armazenar segredos em camada SSR.
- **Banco de Dados & ORM:** **PostgreSQL 17 (`postgres:17-alpine`) + Prisma ORM 7 (`@prisma/adapter-pg` + `prisma.config.ts`)** (`:5432`) — tipagem forte gerada do schema, migrations versionadas e suporte nativo a campos binários (`Bytes`) para dados cifrados.
- **Infra local:** **Docker Desktop + Docker Compose v2+** — permite subir banco, API e interface com um único comando e portas vinculadas estritamente a `127.0.0.1`.

---

## 2. Estrutura do Repositório

- **Organização na raiz:** monorepo simples dividido em `api/`, `web/`, `docs/`, `.github/`, `docker-compose.yml`, `docker-compose.dev.yml` e arquivos compartilhados de formatação/commits (`.prettierrc`, `.editorconfig`, `commitlint.config.mjs`).
- **Fronteira Nuxt ↔ NestJS:**
  - **Nuxt (`web/`)** cuida exclusivamente da interface, UX (auto-lock visual, clipboard, busca reativa) e geração aleatória de senhas no cliente; **nunca** acessa o banco nem conhece chaves criptográficas.
  - **NestJS (`api/`)** é a **única API** do sistema, responsável por setup, autenticação, sessão, criptografia, validação (`class-validator`), regras de negócio e acesso ao PostgreSQL.
  - **Same-origin via proxy:** o Nuxt encaminha `/api/**` para o NestJS via `routeRules`, mantendo navegador e API na mesma origem (`http://localhost:3000`).

---

## 3. Arquitetura de Segurança

- **Login / Senha mestra:** usuário único garantido no nível do banco pela coluna `singleton Boolean @unique @default(true)` em `users`. Política de `12–128` caracteres sem trim, hash **Argon2id** (`memoryCost: 65536`, `timeCost: 3`, `parallelism: 4`), erro genérico no login (`"Senha incorreta."`) e `@nestjs/throttler` (`5` tentativas/minuto).
- **Sessão e Auto-lock (5 min):** token aleatório de 32 bytes (`base64url`) entregue no cookie `omnikey_sid` (`HttpOnly`, `SameSite=Strict`, `Path=/`, `Secure` via `COOKIE_SECURE`) e armazenado apenas como hash **SHA-256** no PostgreSQL. Expiração **idle de 5 min com sliding expiration** + teto **absoluto de 8h**. `SessionGuard` global bloqueia todas as rotas que não possuem `@Public()`. Toda resposta autenticada envia `X-Session-Expires-At`, alimentando o contador visual no front, o modal de aviso aos 60s (`POST /api/auth/refresh`) e o lock automático com limpeza da store Pinia.
- **Criptografia do Cofre (Modelo A):** **AES-256-GCM** usando `VAULT_ENCRYPTION_KEY` (32 bytes em Base64 no `.env`, validada no boot). Cada operação de cifra em `password` e `notes` gera um **IV aleatório único de 12 bytes**, produz `authTag` de 16 bytes e vincula o `id` do item como **AAD**. Listagens nunca retornam segredos; a descriptografia ocorre somente sob demanda em `GET /api/vault/items/:id/secret`.
- **Reset de senha (CLI):** comando local `npm run cli:reset-password -w api` (ou via `docker compose exec api ...`) lê a nova senha 2x sem eco, valida a política, grava novo hash Argon2id e apaga todas as sessões ativas. Os itens do cofre permanecem intactos porque a chave do cofre independe da senha mestra (trade-off: backup do `.env` é indispensável junto ao `pg_dump`).
- **Proteções da API:** `helmet`, `ValidationPipe` (`whitelist`, `forbidNonWhitelisted`, `transform`), `CsrfGuard` global (exige `X-Requested-With: OmniKey` + checagem de `Origin` em mutações), CORS restrito a `http://localhost:3000`, `Cache-Control: no-store` na API, `nestjs-pino` com `redact` de segredos e `.env` ignorado pelo Git + Gitleaks no CI.

---

## 4. Fluxos Principais e Regras de Negócio

- **Primeiro acesso (Setup Inicial):** middleware global do Nuxt consulta `GET /api/setup/status`. Com banco vazio (`initialized: false`), redireciona para `/setup` e cria o usuário único + primeira sessão; após inicializado, `/setup` redireciona para `/login` e `POST /api/setup` retorna `409 Conflict`.
- **Login / Bloqueio / Logout:** login cria sessão no Postgres e seta cookie `HttpOnly`; atividade normal renova o idle de 5 min; em `0s` ou `401`, o front limpa todas as stores Pinia e redireciona para `/login?locked=1`; logout apaga a sessão no banco e limpa o cookie.
- **Cofre (CRUD + Ver/Copiar):** criação/edição valida DTOs e cifra senha e observações com IVs distintos; exclusão pede confirmação e remove tags órfãs em transação; busca combina `search` (case-insensitive no nome) + `favorite` + `tags` (todas selecionadas); revelar/copiar consome `/secret` e mascara/limpa o clipboard em 30s (melhor esforço).
- **Gerador de Senhas:** executa no **Front-end** via **Web Crypto API** (`crypto.getRandomValues` com rejection sampling sem viés + Fisher-Yates), evitando envio de senhas não salvas pela rede. Oferece tamanho `4–128` (padrão `20`), conjuntos configuráveis, exclusão de ambíguos, presets (`Forte`, `Sem símbolos`, `PIN numérico`) e cálculo de entropia em bits.

---

## 5. Decisões de Arquitetura (ADRs resumidos)

1. **Monorepo simples (`npm workspaces`):** mantém back-end e front-end no mesmo repositório sem complexidade de orquestradores pesados, facilitando o onboarding open-source.
2. **PostgreSQL + Prisma ORM:** garante integridade relacional, suporte nativo a colunas `Bytes`, tipagem automática e migrations seguras via `prisma migrate`.
3. **Sessão em banco + Cookie `HttpOnly` em vez de JWT:** viabiliza revogação imediata (logout, troca de senha, reset CLI), sliding expiration real de 5 min e proteção contra leitura via XSS.
4. **Criptografia Modelo A (`VAULT_ENCRYPTION_KEY` no `.env`):** atende diretamente ao requisito de reset local de senha sem perda do cofre, documentando a obrigatoriedade de backup do `.env`.
5. **Nuxt 4 (`ssr: false`) + Proxy `/api/**` + Gerador no cliente:** elimina risco de vazamento em SSR, garante tráfego same-origin para `SameSite=Strict` e mantém a geração aleatória 100% local no navegador.
6. **Unicidade de usuário via coluna `singleton`:** assegura no próprio PostgreSQL que apenas um usuário exista na v1, evitando race condition no setup inicial.
