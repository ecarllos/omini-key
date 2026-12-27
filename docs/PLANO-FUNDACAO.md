# Plano Oficial de Fundação e Engenharia — OmniKey (v1)

> **Status:** Verdade oficial v1 (`2026-12-12`) · **Licença:** MIT · **Autor:** Eduardo  
> **Regra de ouro:** Se não está neste documento (ou no [PRD](./PRD.md)), **não existe** na v1. Qualquer mudança arquitetural, de stack, de convenção ou de segurança exige **PR dedicado alterando este documento + registro em ADR** (Seção 21) antes de virar código.

---

## Sumário

- [0. Como usar este documento](#0-como-usar-este-documento)
- [1. Visão rápida do produto e escopo](#1-visão-rápida-do-produto-e-escopo)
- [2. Decisões oficiais de stack e versões](#2-decisões-oficiais-de-stack-e-versões)
- [3. Fase 1 — Ambiente local no Windows](#3-fase-1--ambiente-local-no-windows)
- [4. Fase 2 — Repositório, monorepo e governança](#4-fase-2--repositório-monorepo-e-governança)
- [5. Convenções de código e nomenclatura](#5-convenções-de-código-e-nomenclatura)
- [6. Convenções de Git, commits, branches, PRs e versionamento](#6-convenções-de-git-commits-branches-prs-e-versionamento)
- [7. Arquitetura do sistema e estrutura de módulos](#7-arquitetura-do-sistema-e-estrutura-de-módulos)
- [8. Banco de dados (PostgreSQL + Prisma)](#8-banco-de-dados-postgresql--prisma)
- [9. Arquitetura de segurança](#9-arquitetura-de-segurança)
- [10. Contrato e convenções da API REST](#10-contrato-e-convenções-da-api-rest)
- [11. Fluxos principais e regras de negócio](#11-fluxos-principais-e-regras-de-negócio)
- [12. Front-end (Nuxt 4 em modo SPA)](#12-front-end-nuxt-4-em-modo-spa)
- [13. Fase 3 — Infraestrutura local e segredos](#13-fase-3--infraestrutura-local-e-segredos)
- [14. Fase 4 — Esqueleto do Back-end (NestJS)](#14-fase-4--esqueleto-do-back-end-nestjs)
- [15. Fase 5 — Esqueleto do Front-end (Nuxt 4)](#15-fase-5--esqueleto-do-front-end-nuxt-4)
- [16. Fase 6 — Estratégia de testes e cobertura](#16-fase-6--estratégia-de-testes-e-cobertura)
- [17. Fase 7 — CI/CD, segurança contínua e proteção de branch](#17-fase-7--cicd-segurança-contínua-e-proteção-de-branch)
- [18. Fase 8 — Walking Skeleton (Marco "Base Pronta")](#18-fase-8--walking-skeleton-marco-base-pronta)
- [19. Roadmap de desenvolvimento pós-base](#19-roadmap-de-desenvolvimento-pós-base)
- [20. Definition of Ready (DoR) e Definition of Done (DoD)](#20-definition-of-ready-dor-e-definition-of-done-dod)
- [21. ADRs — Architecture Decision Records](#21-adrs--architecture-decision-records)
- [22. Riscos e armadilhas conhecidas](#22-riscos-e-armadilhas-conhecidas)
- [Apêndice A — `.env.example` oficial](#apêndice-a--envexample-oficial)
- [Apêndice B — `docker-compose.yml` oficial](#apêndice-b--docker-composeyml-oficial)
- [Apêndice C — Template oficial de Pull Request](#apêndice-c--template-oficial-de-pull-request)
- [Apêndice D — Exemplos práticos de commits](#apêndice-d--exemplos-práticos-de-commits)
- [Apêndice E — Glossário técnico essencial](#apêndice-e--glossário-técnico-essencial)
- [Apêndice F — Comandos do dia a dia (Cheat Sheet)](#apêndice-f--comandos-do-dia-a-dia-cheat-sheet)

---

## 0. Como usar este documento

Este documento é o **manual único de implantação da base** do OmniKey. Ele separa **o que você decide antes** (Seções 1–2, 5–12, 20–22) **da ordem exata de execução** (Fases 1 a 8) e **do roadmap depois que a base estiver de pé** (Seção 19).

### Regras de execução

1. **Execute na ordem exata das Fases (1 → 2 → 3 → 4 → 5 → 6 → 7 → 8).** Não pule fases e não comece a codar telas ou regras do cofre antes de concluir a **Fase 8 (Walking Skeleton)**.
2. **Marque cada checkbox `- [ ]` somente após rodar o comando de verificação correspondente** e confirmar a saída esperada.
3. **Sem improviso:** Toda escolha tecnológica, porta, header, algoritmo, esquema de tabela e regra de commit já está fechada aqui. Não troque bibliotecas no meio da execução sem abrir um ADR.
4. **Regra das duas fontes:**
   - **Produto / O quê construir:** [docs/PRD.md](./PRD.md)
   - **Arquitetura resumida:** [docs/ARCHITECTURE.MD](./ARCHITECTURE.MD)
   - **Verdade operacional completa:** este arquivo (`docs/PLANO-FUNDACAO.md`)
5. **Definição de Pronto de cada Fase:** uma fase só termina quando todos os checkboxes dela estão marcados, o repositório compila/roda conforme o critério da fase e as alterações estão commitadas em branch via PR (após a Fase 2).

---

## 1. Visão rápida do produto e escopo

O **OmniKey** é um gerenciador de senhas **open-source (MIT)**, **local (`localhost`)** e **de usuário único na v1**, desenhado para substituir anotações inseguras por um cofre web simples, com geração de senhas forte, criptografia em repouso e auto-lock.

### Escopo oficial da v1 (congelado pelo PRD)

| Entra na v1 (obrigatório)                                   | Fica fora da v1 (proibido implementar agora)             |
| :---------------------------------------------------------- | :------------------------------------------------------- |
| Interface web em `http://localhost:3000`                    | Aplicativo mobile nativo                                 |
| Setup inicial de senha mestra (usuário único)               | Múltiplos usuários / multi-tenant                        |
| Login com senha mestra (hash Argon2id)                      | Recuperação / verificação por e-mail _(v2)_              |
| Auto-lock / expiração de sessão em **5 minutos**            | Login social / OAuth / passkeys                          |
| Cofre: criar, listar, editar, apagar itens (1 senha/item)   | Múltiplas senhas por item                                |
| Ver/esconder senha sob demanda + copiar em 1 clique         | Extensão de navegador                                    |
| Campo de **observações** por item (cifrado)                 | Preenchimento automático (autofill)                      |
| Busca por nome + filtro por tags + filtro por favoritos     | Pastas hierárquicas                                      |
| Gerador automático 100% aleatório e forte                   | Compartilhamento entre usuários                          |
| Criptografia AES-256-GCM com chave no `.env` (**Modelo A**) | Derivação da chave do cofre pela senha mestra (Modelo B) |
| Reset da senha mestra via CLI local                         | Interface web de recuperação de senha                    |
| Subida completa via `docker compose up` + `README.md` claro | Deploy em nuvem / SaaS                                   |

---

## 2. Decisões oficiais de stack e versões

Cada peça foi escolhida para maximizar segurança, produtividade e clareza arquitetural sem adicionar complexidade desnecessária à v1.

| Camada                     | Escolha oficial                                                   | Por quê                                                                                                                 |
| :------------------------- | :---------------------------------------------------------------- | :---------------------------------------------------------------------------------------------------------------------- |
| **Runtime**                | Node.js LTS ativo (v22.x ou v24.x LTS)                            | Único runtime entre back e front, `node:crypto` nativo maduro e suporte longo.                                          |
| **Gerenciador de pacotes** | `npm` com **npm workspaces**                                      | Já nativo no Node, repositório já usa `package-lock.json`, zero ferramenta extra para contribuidores.                   |
| **Linguagem**              | **TypeScript 5.x** (`strict: true`)                               | Segurança de tipos ponta a ponta; **não** usar TypeScript 7 (`^7.0.2` presente hoje na raiz — será removido na Fase 2). |
| **Back-end**               | **NestJS 11**                                                     | Arquitetura modular, DI, guards, pipes e filtros nativos; stack já dominada pelo autor.                                 |
| **Front-end**              | **Nuxt 4** (Vue 3, diretório `app/`, `ssr: false`)                | Organização por convenção, roteamento automático e modo SPA evita segredos em SSR mantendo a simplicidade do Vue.       |
| **UI & Estilo**            | **Nuxt UI + Tailwind CSS**                                        | Componentes acessíveis prontos (modais, inputs, badges, toasts) sem reinventar design system na v1.                     |
| **Estado Front-end**       | **Pinia**                                                         | Store oficial do ecossistema Vue/Nuxt, tipada e fácil de limpar integralmente no auto-lock.                             |
| **Validação Front-end**    | **Zod**                                                           | Schemas declarativos leves no cliente, reutilizáveis entre composables e formulários.                                   |
| **Validação Back-end**     | **`class-validator` + `class-transformer`**                       | Integração nativa com `ValidationPipe` do NestJS e DTOs.                                                                |
| **Config Back-end**        | **`@nestjs/config` + `zod` (ou `Joi`)**                           | Valida todas as variáveis de ambiente no boot; o processo falha imediatamente se faltar ou estiver malformada.          |
| **ORM & Banco**            | **Prisma ORM 7 + PostgreSQL 17 (`postgres:17-alpine`)**           | Migrations versionadas e declarativas, tipagem gerada do schema e banco relacional robusto em container único.          |
| **Hash da senha mestra**   | **`argon2` (Argon2id)**                                           | Vencedor do Password Hashing Competition, resistente a GPU/ASIC e side-channel (RFC 9106).                              |
| **Criptografia do cofre**  | **`node:crypto` (AES-256-GCM)**                                   | Biblioteca padrão auditada do Node, sem dependência externa, com confidencialidade + integridade (authTag + AAD).       |
| **Segurança HTTP / Logs**  | **`helmet`, `@nestjs/throttler`, `cookie-parser`, `nestjs-pino`** | Cabeçalhos seguros, rate limit no login, leitura de cookie `HttpOnly` e logs JSON estruturados com `redact`.            |
| **Testes**                 | **Jest + Supertest (back) · Vitest (front) · Playwright (E2E)**   | Padrão nativo de cada framework e validação real no navegador para fluxos críticos.                                     |
| **Infraestrutura local**   | **Docker Desktop + Docker Compose v2+**                           | Garante que qualquer pessoa clone o repositório e suba DB + API + UI com um único comando.                              |

### Registro de versões fixadas (preencher na Fase 1/4/5)

> **Regra:** Após instalar cada ferramenta e iniciar cada projeto, preencha a coluna **"Versão exata instalada"** e consulte exclusivamente a documentação oficial correspondente a essa versão.

| Ferramenta / Pacote                                         | Faixa oficial                         | Versão exata instalada           | Arquivo onde fica fixada    |
| :---------------------------------------------------------- | :------------------------------------ | :------------------------------- | :-------------------------- |
| Node.js LTS                                                 | `22.x` ou `24.x` LTS                  | `v22.14.0`                       | `.nvmrc`                    |
| npm                                                         | compatível com Node LTS               | `10.9.2`                         | `package.json` (`engines`)  |
| Docker Desktop / Engine                                     | Engine 24+ / Compose v2+              | `Docker 29.7.2 · Compose v5.5.1` | N/A (sistema)               |
| Git                                                         | `>= 2.40`                             | `2.48.1.windows.1`               | N/A (sistema)               |
| TypeScript                                                  | `5.7.x` – `5.8.x`                     | `_________________`              | `api/` e `web/package.json` |
| NestJS (`@nestjs/core`)                                     | `11.x`                                | `_________________`              | `api/package.json`          |
| Nuxt (`nuxt`)                                               | `4.x` (ou `3.15+` com v4 compat)      | `_________________`              | `web/package.json`          |
| Prisma (`prisma` / `@prisma/client` / `@prisma/adapter-pg`) | `7.x` (fixar `@7`, evitar `8.0.0-rc`) | `7.10.1`                         | `api/package.json`          |
| PostgreSQL (imagem Docker)                                  | `17-alpine`                           | `postgres:17-alpine`             | `docker-compose*.yml`       |

---

## 3. Fase 1 — Ambiente local no Windows

Execute todos os passos no **PowerShell** (ou Terminal do Windows) **antes** de criar qualquer arquivo no projeto.

### 3.1. Ferramentas obrigatórias

- [x] **1.1. Instalar gerenciador de Node (`fnm` recomendado ou `nvm-windows`):**
      _(Opcional/dispensado porque você já tem `Node v22.14.0` LTS instalado diretamente; só instale se alternar entre versões em outros projetos.)_
  ```powershell
  winget install Schniz.fnm
  ```
  Configure no perfil do PowerShell (`$PROFILE`) conforme a saída do `fnm env --use-on-cd --shell powershell`, reinicie o terminal e instale o Node LTS ativo:
  ```powershell
  fnm install --lts
  fnm default lts-latest
  ```
- [x] **1.2. Instalar Git para Windows (`>= 2.40`):**
  ```powershell
  winget install Git.Git
  ```
- [x] **1.3. Instalar Docker Desktop (com WSL 2 habilitado):** _(abrir Docker Desktop antes da Fase 3)_
  - Baixe/instale via `winget install Docker.DockerDesktop` ou instalador oficial.
  - Abra o Docker Desktop, aceite os termos, ative **Use the WSL 2 based engine** e aguarde o status `Engine running`.
- [x] **1.4. Instalar GitHub CLI (`gh`) para gerenciar PRs, issues e proteção de branch:**
  ```powershell
  winget install GitHub.cli
  gh auth login
  ```
- [x] **1.5. Configurar VS Code + extensões obrigatórias:**
  - `dbaeumer.vscode-eslint` (ESLint)
  - `esbenp.prettier-vscode` (Prettier)
  - `Vue.volar` (Vue - Official)
  - `Prisma.prisma` (Prisma)
  - `ms-azuretools.vscode-docker` (Docker)
  - `editorconfig.editorconfig` (EditorConfig)
  - `eamodio.gitlens` (GitLens)

### 3.2. Configuração obrigatória do Git e PowerShell no Windows

- [x] **1.6. Liberar execução de scripts `npm`/`npx` no PowerShell (se `npm -v` falhar com erro de `npm.ps1` / `PSSecurityException`):**
  ```powershell
  Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned
  ```
  > **Por quê `RemoteSigned`?** No Windows, se a política de execução estiver `Undefined` ou `Restricted`, o PowerShell bloqueia `npm.ps1` e `npx.ps1`. `RemoteSigned` no escopo `CurrentUser` libera scripts locais sem exigir permissões de administrador.
- [x] **1.7. Configurar identidade, fim de linha e branch padrão do Git:**
  ```powershell
  git config --global user.name "Eduardo"
  git config --global user.email "<seu-email-do-github>"
  git config --global init.defaultBranch main
  git config --global core.autocrlf input
  git config --global pull.rebase true
  git config --global fetch.prune true
  ```
  > **Por quê `core.autocrlf input`?** Garante que o repositório mantenha `LF` (padrão Linux/Docker/ESLint/Prettier) sem converter arquivos para `CRLF` no commit.

### 3.3. Verificação da Fase 1

- [x] **1.8. Rodar e conferir todas as versões (todos devem retornar sucesso):**
  ```powershell
  node -v
  npm -v
  git --version
  git config --global core.autocrlf
  docker --version
  docker compose version
  gh auth status
  ```
- [x] **1.9. Preencher a tabela da Seção 2** com as versões exatas de Node, npm, Docker e Git.

---

## 4. Fase 2 — Repositório, monorepo e governança

Esta fase limpa o estado atual do repositório `c:\dev\omini-key`, estrutura o monorepo com **npm workspaces**, configura formatação/lint/hooks e cria toda a governança open-source antes da primeira linha de código da aplicação.

### 4.1. Diagnóstico do estado atual e limpeza obrigatória

O repositório atual contém:

- `package.json` na raiz com `"typescript": "^7.0.2"` e `"license": "ISC"` (divergindo do arquivo `LICENSE` que já é **MIT**).
- `tsconfig.json` na raiz e pasta `src/` vazia.
- `docs/git.md` listado dentro de `.gitignore` (por isso não é versionado no GitHub).

Passos da limpeza:

- [x] **2.1. Remover artefatos soltos da raiz** (`tsconfig.json`, `src/` vazio, `node_modules/` atual e `package-lock.json` atual que prende o TypeScript 7).
- [x] **2.2. Criar `.nvmrc` na raiz** contendo apenas a versão major/completa do Node LTS instalada (ex.: `22`).
- [x] **2.3. Reescrever o `package.json` da raiz** como workspace privado:
  - `"name": "omnikey"` (ou `"omini-key"` mantendo o slug do repo), `"private": true`, `"license": "MIT"`.
  - `"engines": { "node": ">=22.0.0", "npm": ">=10.0.0" }`.
  - `"workspaces": ["api", "web"]`.
  - Scripts globais de orquestração:
    - `"dev"`: sobe `docker compose -f docker-compose.dev.yml up -d` e roda `api` + `web` em paralelo (`concurrently`).
    - `"lint"`, `"format"`, `"format:check"`, `"typecheck"`, `"test"`, `"build"`: delegam para ambos os workspaces (`npm run <script> --workspaces --if-present`).
    - `"prepare"`: `"husky"`.
  - `devDependencies` na raiz: apenas ferramentas compartilhadas de governança (`prettier`, `husky`, `lint-staged`, `@commitlint/cli`, `@commitlint/config-conventional`, `concurrently`). **Proibido instalar `typescript` 7 na raiz.**
- [x] **2.4. Verificar `.gitignore` na raiz:**
      Garantir que contenha no mínimo:
  ```gitignore
  node_modules/
  dist/
  .output/
  .nuxt/
  coverage/
  api/src/generated/
  .env
  .env.*
  !.env.example
  *.log
  .DS_Store
  Thumbs.db
  playwright-report/
  test-results/
  ```
  > **Nota:** `docs/git.md` está no `.gitignore` atual. A partir de agora, **este documento (`docs/PLANO-FUNDACAO.md`, Seção 6)** é a fonte oficial e versionada das convenções de Git.

### 4.2. Padrões globais de estilo e qualidade

- [x] **2.5. Criar `.editorconfig` na raiz:**
  ```ini
  root = true

  [*]
  charset = utf-8
  end_of_line = lf
  indent_style = space
  indent_size = 2
  insert_final_newline = true
  trim_trailing_whitespace = true

  [*.md]
  trim_trailing_whitespace = false
  ```
- [x] **2.6. Criar `.prettierrc` e `.prettierignore` na raiz:**
  ```json
  {
    "semi": true,
    "singleQuote": true,
    "trailingComma": "all",
    "printWidth": 100,
    "tabWidth": 2,
    "endOfLine": "lf"
  }
  ```
  `.prettierignore`: `node_modules`, `dist`, `.output`, `.nuxt`, `coverage`, `api/prisma/migrations`, `api/src/generated`.
- [x] **2.7. Criar `commitlint.config.mjs` na raiz** estendendo `@commitlint/config-conventional` com os tipos oficiais da Seção 6 e regra `header-max-length: [2, 'always', 72]`.
- [x] **2.8. Configurar Husky + lint-staged na raiz:**
  - `npx husky init`
  - `.husky/pre-commit`: `npx lint-staged` (executa `prettier --write` e `eslint --fix` nos arquivos staged de `api/` e `web/`).
  - `.husky/commit-msg`: `npx --no -- commitlint --edit "$1"`.

### 4.3. Arquivos de governança open-source

- [x] **2.9. Confirmar `LICENSE`** como **MIT** (já existe na raiz; garantir ano e autor atualizados).
- [x] **2.10. Criar `SECURITY.md` na raiz:**
  - Instruir explicitamente a **não abrir issue pública** para falhas de segurança (principalmente vazamento de chave, falha de criptografia, bypass de sessão/CSRF/auth).
  - Canal privado oficial: GitHub Security Advisories (`Private vulnerability reporting` ativado no repositório) ou e-mail do mantenedor.
  - Prazo alvo de confirmação (48h) e escopo (v1 local).
- [x] **2.11. Criar `CONTRIBUTING.md` na raiz:**
  - Fluxo de fork/branch, pré-requisitos, link direto para `docs/PLANO-FUNDACAO.md` e `docs/PRD.md`, padrão de commits, como rodar lint/testes antes de abrir PR e tamanho alvo de PR.
- [x] **2.12. Criar `CODE_OF_CONDUCT.md` na raiz** (Contributor Covenant v2.1 em português ou inglês padrão).
- [x] **2.13. Criar `CHANGELOG.md` na raiz** no formato **Keep a Changelog** com seção `[Unreleased]` pronta.
- [x] **2.14. Criar templates do GitHub em `.github/`:**
  - `.github/PULL_REQUEST_TEMPLATE.md` conforme o **Apêndice C**.
  - `.github/ISSUE_TEMPLATE/bug_report.yml` (passos para reproduzir, comportamento esperado, ambiente/SO, logs **sem segredos**).
  - `.github/ISSUE_TEMPLATE/feature_request.yml` (problema que resolve, aderência ao escopo da v1 vs v2).
  - `.github/ISSUE_TEMPLATE/config.yml` (`blank_issues_enabled: false`, link para `SECURITY.md`).

### 4.4. Configuração no GitHub (remoto)

- [x] **2.15. Habilitar no repositório `ecarllos/omini-key`:**
  - **Private vulnerability reporting** (Settings → Code security and analysis).
  - **Dependabot alerts** e **Secret scanning / Push protection** (se disponível para repositório público).
  - **Auto-delete head branches** após merge de PR.
  - **Permitir apenas Squash merge** (desabilitar merge commit e rebase merge na UI do PR para manter histórico linear e compatível com Conventional Commits).
- [x] **2.16. Criar labels padronizadas no GitHub:**
  - Tipo: `type: feat`, `type: fix`, `type: chore`, `type: docs`, `type: security`, `type: test`, `type: infra`
  - Área: `area: api`, `area: web`, `area: database`, `area: crypto`, `area: ci`
  - Prioridade: `priority: high`, `priority: medium`, `priority: low`
  - Comunidade: `good first issue`, `help wanted`
- [x] **2.17. Criar GitHub Project (Kanban)** com 5 colunas: `Backlog` → `To Do` → `In Progress` → `In Review` → `Done`.

---

## 5. Convenções de código e nomenclatura

Estas regras são obrigatórias em todo o código de `api/` e `web/` e serão cobradas via ESLint, TypeScript `strict` e revisão de PR.

| Elemento                                    | Convenção obrigatória                                                             | Exemplo certo                                 | Exemplo errado                 |
| :------------------------------------------ | :-------------------------------------------------------------------------------- | :-------------------------------------------- | :----------------------------- |
| **Idioma do código**                        | Identificadores, classes, endpoints, tabelas e comentários técnicos em **inglês** | `getVaultItemSecret()`                        | `buscarSenhaDoCofre()`         |
| **Idioma da UI e mensagens ao usuário**     | Textos visíveis na tela, validações exibidas e toasts em **pt-BR**                | `'Senha incorreta.'`                          | `'Invalid password.'`          |
| **Arquivos e pastas (TS/JS/Nest)**          | `kebab-case` com sufixo arquitetural                                              | `vault-items.service.ts`                      | `VaultItemsService.ts`         |
| **Componentes Vue**                         | `PascalCase.vue`                                                                  | `VaultItemCard.vue`                           | `vault-item-card.vue`          |
| **Composables Vue**                         | `camelCase` iniciando com `use`                                                   | `useAutoLock.ts`                              | `autoLock.ts`                  |
| **Stores Pinia**                            | `camelCase` (`<nome>.store.ts` ou `<nome>.ts` em `stores/`)                       | `session.ts`, `useSessionStore`               | `SessionStore.ts`              |
| **Classes, Interfaces, Types, DTOs, Enums** | `PascalCase`                                                                      | `CreateVaultItemDto`, `SessionPayload`        | `createVaultItemDTO`           |
| **Variáveis, parâmetros, funções, métodos** | `camelCase`                                                                       | `isFavorite`, `decryptSecret`                 | `is_favorite`, `DecryptSecret` |
| **Constantes globais / tokens**             | `UPPER_SNAKE_CASE`                                                                | `SESSION_COOKIE_NAME`, `MAX_NAME_LENGTH`      | `sessionCookieName`            |
| **Models Prisma**                           | `PascalCase` singular; campos `camelCase`                                         | `model VaultItem { isFavorite Boolean }`      | `model vault_items`            |
| **Tabelas e colunas no PostgreSQL**         | `snake_case` plural para tabelas, `snake_case` para colunas via `@@map` e `@map`  | `@@map("vault_items")`, `@map("is_favorite")` | `VaultItem` no SQL             |
| **Branches Git**                            | `<tipo>/<slug-kebab-case>`                                                        | `feat/vault-crud`                             | `Eduardo/cofre`                |
| **Variáveis de ambiente**                   | `UPPER_SNAKE_CASE`                                                                | `VAULT_ENCRYPTION_KEY`                        | `vaultKey`                     |

### Regras rígidas de TypeScript e ESLint

1. `strict: true` obrigatório no `tsconfig.json` de `api/` e `web/`.
2. Habilitar `noUncheckedIndexedAccess: true` e `noImplicitReturns: true`.
3. **`any` é proibido.** Caso alguma integração de terceiro torne `any` inevitável, use `unknown` + narrowing ou justifique na linha anterior com `// eslint-disable-next-line @typescript-eslint/no-explicit-any -- <motivo técnico objetivo>`.
4. Proibido `console.log` no código de produção: no back-end use o logger `nestjs-pino`; no front-end não deixe logs residuais de debug.
5. Prefira funções pequenas, retorno antecipado (early return) e extração de helpers em vez de aninhamento profundo.

---

## 6. Convenções de Git, commits, branches, PRs e versionamento

### 6.1. Fluxo de branches (GitHub Flow)

- A branch **`main`** está sempre em estado deployável/executável e **protegida** (zero push direto; toda mudança entra via Pull Request aprovado pelo CI).
- Toda tarefa nasce de uma branch criada a partir de `main` atualizada:
  - `feat/<slug>` — nova funcionalidade (ex.: `feat/setup-inicial`)
  - `fix/<slug>` — correção de bug (ex.: `fix/auto-lock-timer`)
  - `chore/<slug>` — tooling, dependências, config (ex.: `chore/ci-pipeline`)
  - `docs/<slug>` — documentação (ex.: `docs/readme-docker`)
  - `refactor/<slug>` — refatoração interna sem mudança de comportamento
  - `test/<slug>` — adição ou correção de testes

### 6.2. Padrão oficial de commits (Conventional Commits)

Formato obrigatório:

```text
<tipo>(<escopo>): <descrição curta em pt-BR no presente do indicativo>
```

- **Tamanho máximo do cabeçalho:** `72` caracteres.
- **Não** coloque ponto final no cabeçalho.
- **Tipos aceitos (validados pelo `commitlint`):**
  - `feat`: nova funcionalidade
  - `fix`: correção de bug
  - `chore`: manutenção, configs, dependências sem alterar comportamento da aplicação
  - `refactor`: reorganização interna sem alterar comportamento observado
  - `style`: formatação, lint, espaços (sem mudança de lógica)
  - `docs`: documentação (`README`, `docs/`, comentários)
  - `test`: criação ou ajuste de testes
  - `build`: build system, Dockerfiles, scripts de empacotamento
  - `perf`: melhoria mensurável de desempenho
  - `ci`: workflows do GitHub Actions, Dependabot, checks automáticos
- **Escopos sugeridos:** `api`, `web`, `auth`, `setup`, `vault`, `tags`, `crypto`, `db`, `cli`, `infra`, `docs`, `ci`, `repo`.

Exemplos **corretos** e **errados** estão detalhados no **Apêndice D**.

### 6.3. Regras de Pull Request

- **Tamanho alvo:** `150` a `350` linhas alteradas por PR (coeso por funcionalidade/camada). Evite PRs gigantes acima de `500` linhas — divida por módulo/etapa limpa.
- **Estratégia de merge:** **Squash and merge** com título seguindo Conventional Commits.
- **Checklist obrigatório (no template do PR):** lint, typecheck, testes verdes, build verde, nenhum segredo commitado e aderência à lista de segurança (Seção 9.8).

### 6.4. Versionamento semântico (SemVer) e Changelog

- Durante o desenvolvimento pré-release: tags `v0.1.0` (base pronta), `v0.2.0`, `v0.3.0`...
- Ao cumprir todos os itens do **Critério de Pronto da v1** no [PRD](./PRD.md): tag **`v1.0.0`** com GitHub Release e atualização do `CHANGELOG.md` movendo `[Unreleased]` para `[1.0.0] - YYYY-MM-DD`.

---

## 7. Arquitetura do sistema e estrutura de módulos

### 7.1. Visão dos containers e fronteira same-origin

```mermaid
flowchart LR
    U["Usuário (Navegador)"] -->|"HTTP :3000"| FE["Front-end: Nuxt 4 SPA (ssr: false)"]
    FE -->|"Proxy /api/** (Same-Origin)"| BE["Back-end: NestJS 11 API (:3001)"]
    BE -->|"Prisma ORM (TCP :5432)"| DB[("PostgreSQL 17")]
    ENV[".env local (VAULT_ENCRYPTION_KEY)"] -.->|"Lido no boot"| BE
```

**Regra de fronteira:**

- O **Front-end (Nuxt)** é exclusivamente camada de apresentação/UI. Ele **não** acessa o banco, **não** conhece `VAULT_ENCRYPTION_KEY`, **não** valida sessão por conta própria e **não** contém regra de negócio de segurança.
- O **Back-end (NestJS)** é a única API do sistema, dono exclusivo da autenticação, autorização, criptografia, validação e acesso ao PostgreSQL.
- O **Nuxt Proxy** encaminha toda chamada `/api/**` para o NestJS (`routeRules`), garantindo que navegador ↔ API operem **same-origin** em `http://localhost:3000`. Assim, cookies `HttpOnly; SameSite=Strict` funcionam nativamente sem atrito cross-origin.

### 7.2. Árvore oficial do repositório

```text
omini-key/
├── .github/
│   ├── ISSUE_TEMPLATE/
│   │   ├── bug_report.yml
│   │   ├── config.yml
│   │   └── feature_request.yml
│   ├── workflows/
│   │   └── ci.yml
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── dependabot.yml
├── .husky/
│   ├── commit-msg
│   └── pre-commit
├── api/
│   ├── prisma/
│   │   ├── migrations/
│   │   └── schema.prisma
│   ├── src/
│   │   ├── cli/
│   │   │   └── reset-password.ts
│   │   ├── common/
│   │   │   ├── decorators/
│   │   │   │   ├── current-session.decorator.ts
│   │   │   │   └── public.decorator.ts
│   │   │   ├── filters/
│   │   │   │   └── http-exception.filter.ts
│   │   │   ├── guards/
│   │   │   │   ├── csrf.guard.ts
│   │   │   │   └── session.guard.ts
│   │   │   ├── interceptors/
│   │   │   │   └── session-header.interceptor.ts
│   │   │   └── pipes/
│   │   ├── generated/
│   │   │   └── prisma/           # gerado pelo Prisma 7, ignorado no Git
│   │   ├── modules/
│   │   │   ├── auth/
│   │   │   ├── config/
│   │   │   ├── crypto/
│   │   │   ├── health/
│   │   │   ├── prisma/
│   │   │   ├── setup/
│   │   │   ├── tags/
│   │   │   └── vault/
│   │   ├── app.module.ts
│   │   └── main.ts
│   ├── test/
│   ├── Dockerfile
│   ├── eslint.config.mjs
│   ├── nest-cli.json
│   ├── package.json
│   ├── prisma.config.ts
│   └── tsconfig.json
├── docs/
│   ├── adr/
│   ├── ARCHITECTURE.MD
│   ├── PLANO-FUNDACAO.md
│   └── PRD.md
├── web/
│   ├── app/
│   │   ├── components/
│   │   ├── composables/
│   │   │   ├── useApi.ts
│   │   │   ├── useAutoLock.ts
│   │   │   ├── useClipboard.ts
│   │   │   └── useSession.ts
│   │   ├── layouts/
│   │   ├── middleware/
│   │   │   └── auth.global.ts
│   │   ├── pages/
│   │   │   ├── items/
│   │   │   │   ├── [id].vue
│   │   │   │   └── new.vue
│   │   │   ├── generator.vue
│   │   │   ├── index.vue
│   │   │   ├── login.vue
│   │   │   └── setup.vue
│   │   ├── stores/
│   │   │   ├── session.ts
│   │   │   └── vault.ts
│   │   ├── utils/
│   │   │   └── password-generator.ts
│   │   └── app.vue
│   ├── test/
│   ├── Dockerfile
│   ├── eslint.config.mjs
│   ├── nuxt.config.ts
│   ├── package.json
│   └── tsconfig.json
├── .editorconfig
├── .env.example
├── .gitignore
├── .nvmrc
├── .prettierignore
├── .prettierrc
├── CHANGELOG.md
├── CODE_OF_CONDUCT.md
├── commitlint.config.mjs
├── CONTRIBUTING.md
├── docker-compose.dev.yml
├── docker-compose.yml
├── LICENSE
├── package.json
├── README.md
└── SECURITY.md
```

### 7.3. Responsabilidades dos módulos do Back-end (`api/src/modules/`)

| Módulo   | Responsabilidade única                                                                                                     |
| :------- | :------------------------------------------------------------------------------------------------------------------------- |
| `config` | Carrega `.env`, valida schema (Zod ou Joi) e expõe config tipada. Trava o boot em caso de erro.                            |
| `prisma` | Encapsula `PrismaClient`, lifecycle (`onModuleInit`, `onModuleDestroy`) e health check do banco.                           |
| `crypto` | Criptografia/descriptografia AES-256-GCM com AAD (`itemId`), geração de tokens aleatórios e hash SHA-256.                  |
| `health` | Endpoint `GET /api/health` (`@Public()`), verifica API + conexão com PostgreSQL (`SELECT 1`).                              |
| `setup`  | Verifica se o sistema foi inicializado (`GET /api/setup/status`) e executa o cadastro único (`POST /api/setup`).           |
| `auth`   | Login, logout, refresh, troca de senha, hash Argon2id, criação/rotação/revogação de sessões no banco.                      |
| `vault`  | CRUD de itens do cofre, busca combinada, toggle de favorito e endpoint dedicado `secret` para descriptografia sob demanda. |
| `tags`   | Listagem de tags existentes, normalização (`trim + lowercase`), associação N:N e limpeza de tags órfãs.                    |

---

## 8. Banco de dados (PostgreSQL + Prisma)

### 8.1. Diagrama Entidade-Relacionamento

```mermaid
erDiagram
    User ||--o{ Session : "possui"
    VaultItem ||--o{ VaultItemTag : "classificado"
    Tag ||--o{ VaultItemTag : "agrupa"

    User {
        uuid id PK
        varchar displayName
        text passwordHash
        boolean singleton UK
        timestamptz passwordChangedAt
        timestamptz createdAt
        timestamptz updatedAt
    }

    Session {
        uuid id PK
        char64 tokenHash UK
        uuid userId FK
        timestamptz createdAt
        timestamptz lastActivityAt
        timestamptz expiresAt
        timestamptz absoluteExpiresAt
        varchar userAgent
    }

    VaultItem {
        uuid id PK
        varchar name
        varchar url
        varchar username
        bytes passwordCiphertext
        bytes passwordIv
        bytes passwordAuthTag
        bytes notesCiphertext
        bytes notesIv
        bytes notesAuthTag
        boolean isFavorite
        int keyVersion
        timestamptz lastCopiedAt
        timestamptz createdAt
        timestamptz updatedAt
    }

    Tag {
        uuid id PK
        varchar name
        varchar nameNormalized UK
        timestamptz createdAt
    }

    VaultItemTag {
        uuid itemId PK,FK
        uuid tagId PK,FK
    }
```

### 8.2. Schema Prisma de referência (`api/prisma/schema.prisma`)

```prisma
generator client {
  provider     = "prisma-client"
  output       = "../src/generated/prisma"
  moduleFormat = "cjs"
}

datasource db {
  provider = "postgresql"
}

model User {
  id                String    @id @default(uuid()) @db.Uuid
  displayName       String    @map("display_name") @db.VarChar(50)
  passwordHash      String    @map("password_hash") @db.Text
  singleton         Boolean   @unique @default(true)
  passwordChangedAt DateTime  @default(now()) @map("password_changed_at") @db.Timestamptz(3)
  createdAt         DateTime  @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt         DateTime  @updatedAt @map("updated_at") @db.Timestamptz(3)
  sessions          Session[]

  @@map("users")
}

model Session {
  id                String   @id @default(uuid()) @db.Uuid
  tokenHash         String   @unique @map("token_hash") @db.Char(64)
  userId            String   @map("user_id") @db.Uuid
  createdAt         DateTime @default(now()) @map("created_at") @db.Timestamptz(3)
  lastActivityAt    DateTime @default(now()) @map("last_activity_at") @db.Timestamptz(3)
  expiresAt         DateTime @map("expires_at") @db.Timestamptz(3)
  absoluteExpiresAt DateTime @map("absolute_expires_at") @db.Timestamptz(3)
  userAgent         String?  @map("user_agent") @db.VarChar(255)

  user User @relation(fields: [userId], references: [id], onDelete: Cascade)

  @@index([expiresAt])
  @@index([userId])
  @@map("sessions")
}

model VaultItem {
  id                 String         @id @db.Uuid
  name               String         @db.VarChar(100)
  url                String?        @db.VarChar(2048)
  username           String?        @db.VarChar(255)
  passwordCiphertext Bytes          @map("password_ciphertext")
  passwordIv         Bytes          @map("password_iv")
  passwordAuthTag    Bytes          @map("password_auth_tag")
  notesCiphertext    Bytes?         @map("notes_ciphertext")
  notesIv            Bytes?         @map("notes_iv")
  notesAuthTag       Bytes?         @map("notes_auth_tag")
  isFavorite         Boolean        @default(false) @map("is_favorite")
  keyVersion         Int            @default(1) @map("key_version")
  lastCopiedAt       DateTime?      @map("last_copied_at") @db.Timestamptz(3)
  createdAt          DateTime       @default(now()) @map("created_at") @db.Timestamptz(3)
  updatedAt          DateTime       @updatedAt @map("updated_at") @db.Timestamptz(3)
  tags               VaultItemTag[]

  @@index([name])
  @@index([isFavorite])
  @@map("vault_items")
}

model Tag {
  id             String         @id @default(uuid()) @db.Uuid
  name           String         @db.VarChar(30)
  nameNormalized String         @unique @map("name_normalized") @db.VarChar(30)
  createdAt      DateTime       @default(now()) @map("created_at") @db.Timestamptz(3)
  items          VaultItemTag[]

  @@map("tags")
}

model VaultItemTag {
  itemId String @map("item_id") @db.Uuid
  tagId  String @map("tag_id") @db.Uuid

  item VaultItem @relation(fields: [itemId], references: [id], onDelete: Cascade)
  tag  Tag       @relation(fields: [tagId], references: [id], onDelete: Cascade)

  @@id([itemId, tagId])
  @@index([tagId])
  @@map("vault_item_tags")
}
```

#### Configuração obrigatória do Prisma 7 (`api/prisma.config.ts` e `PrismaService`)

No **Prisma 7 (`7.10.1`)**, a `url` foi removida de `schema.prisma`, o cliente é gerado fora de `node_modules` via driver adapter (`@prisma/adapter-pg` + `pg`) e o NestJS precisa de `moduleFormat = "cjs"` (sem isso, o runtime CommonJS do NestJS falha com `ReferenceError: exports is not defined in ES module scope`).

**`api/prisma.config.ts`:**

```ts
import 'dotenv/config';
import { defineConfig, env } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
  },
  datasource: {
    url: env('DATABASE_URL'),
  },
});
```

**`api/src/modules/prisma/prisma.service.ts`:**

```ts
import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../../generated/prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(configService: ConfigService) {
    const adapter = new PrismaPg({
      connectionString: configService.getOrThrow<string>('DATABASE_URL'),
    });
    super({ adapter });
  }

  async onModuleInit(): Promise<void> {
    await this.$connect();
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
```

### 8.3. Regras invioláveis de banco de dados

1. **`VaultItem.id` sem `@default(uuid())`:** o `id` (UUID v4) deve ser gerado **na aplicação** (`crypto.randomUUID()`) **antes** da cifragem, pois ele é usado como **AAD** no AES-256-GCM.
2. **Garantia de usuário único no nível do banco:** o campo `singleton Boolean @unique @default(true)` impede que duas chamadas concorrentes de `/api/setup` criem dois usuários (o segundo insert falha com código Prisma `P2002`, tratado como `409 Conflict`).
3. **Observações sempre cifradas:** quando `notes` for enviado no `POST`/`PATCH`, todos os 3 campos (`notesCiphertext`, `notesIv`, `notesAuthTag`) são preenchidos juntos; quando ausente/vazio, todos os 3 ficam `null`.
4. **Limpeza de tags órfãs:** dentro da mesma transação de `PATCH` ou `DELETE` de um `VaultItem`, remover qualquer `Tag` que não possua mais nenhum registro em `VaultItemTag`.
5. **Migrations:**
   - Em desenvolvimento: sempre criar via `npx prisma migrate dev --name <descricao-kebab-case>`.
   - Em container/produção: rodar somente `npx prisma migrate deploy`.
   - **Proibido** editar arquivo de migration já commitado na `main`. Se precisar ajustar, gere uma nova migration.
   - **Proibido** executar seed com senhas ou usuários reais no startup de produção.
6. **Backup e Restore (obrigatório documentar no `README.md`):**
   - O backup do cofre exige **dois artefatos juntos**: o dump do PostgreSQL (`pg_dump`) **e** o arquivo `.env` contendo `VAULT_ENCRYPTION_KEY`.
   - Sem o `.env` original, os registros cifrados no banco tornam-se **irrecuperáveis**.

---

## 9. Arquitetura de segurança

### 9.1. Senha mestra e Hash (Argon2id)

- **Política da senha mestra:** mínimo `12` caracteres, máximo `128` caracteres. Aceita espaços, Unicode e qualquer símbolo (não truncar nem aplicar `.trim()`).
- **Algoritmo:** pacote `argon2` com variante **`argon2id`** e parâmetros mínimos RFC 9106:
  - `memoryCost: 65536` (64 MiB)
  - `timeCost: 3`
  - `parallelism: 4`
- **Erro genérico no login:** qualquer falha de senha ou estado inválido no login retorna exatamente `401 Unauthorized` com mensagem `"Senha incorreta."`.
- **Proteção contra força bruta:** `@nestjs/throttler` configurado especificamente na rota `POST /api/auth/login` para máximo de **5 tentativas por minuto** por IP (retorna `429 Too Many Requests`).

### 9.2. Sessão, Cookie `HttpOnly` e Auto-lock (5 minutos)

- **Token de sessão:** gerado com `randomBytes(32).toString('base64url')` (256 bits de entropia).
- **Armazenamento no banco:** somente o hash **SHA-256 em hex (64 chars)** vai para `sessions.token_hash`. O token bruto existe apenas no cookie do cliente.
- **Atributos do cookie (`omnikey_sid`):**
  - `httpOnly: true` (invisível para `document.cookie` / XSS)
  - `sameSite: 'strict'`
  - `path: '/'`
  - `secure: configService.get<boolean>('COOKIE_SECURE')` (`false` em `http://localhost`, `true` se atrás de HTTPS)
- **Expiração em duas camadas:**
  1. **Idle timeout (sliding expiration):** `5 minutos` (`SESSION_IDLE_MINUTES=5`). Toda requisição autenticada válida verifica `now <= session.expiresAt` e atualiza `lastActivityAt = now` e `expiresAt = now + 5 min`.
  2. **Absolute timeout:** `8 horas` (`SESSION_ABSOLUTE_HOURS=8`). Mesmo renovando, nenhuma sessão ultrapassa `absoluteExpiresAt`; ao vencer, exige novo login.
- **Guard global seguro por padrão:** `SessionGuard` registrado como `APP_GUARD` no `AppModule`. Todas as rotas exigem sessão por padrão; rotas públicas (`GET /api/health`, `GET /api/setup/status`, `POST /api/setup`, `POST /api/auth/login`) devem ser explicitamente marcadas com `@Public()`.
- **Sinalização ao Front-end:** o `SessionHeaderInterceptor` anexa em toda resposta autenticada o cabeçalho `X-Session-Expires-At` com o timestamp ISO UTC de `session.expiresAt`.

### 9.3. Proteção contra CSRF e CORS

- **Same-origin + SameSite:** o cookie é `SameSite=Strict` e o tráfego passa pelo proxy `/api/**` do Nuxt.
- **Header customizado obrigatório (`CsrfGuard` global):** toda requisição mutável (`POST`, `PUT`, `PATCH`, `DELETE`) para `/api/**` exige o cabeçalho `X-Requested-With: OmniKey` e valida se o cabeçalho `Origin` (quando presente no navegador) corresponde à origem permitida (`CORS_ORIGIN`). Formulários HTML simples cross-site não conseguem injetar cabeçalhos customizados.
- **CORS:** configurado no NestJS restrito a `CORS_ORIGIN` (`http://localhost:3000`) com `credentials: true` e `exposedHeaders: ['X-Session-Expires-At']`.

### 9.4. Criptografia do Cofre — Modelo A (AES-256-GCM)

- **Chave mestra de dados:** variável `VAULT_ENCRYPTION_KEY` no `.env`, exatamente **32 bytes (256 bits)** codificados em **Base64** (44 caracteres).
  - Comando oficial de geração:
    ```powershell
    node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
    ```
  - No boot da aplicação, o módulo `config` decodifica de Base64 e valida `buf.length === 32`. Se for diferente, a aplicação **aborta a inicialização**.
- **Regras criptográficas por campo cifrado (`password` e `notes`):**
  - Algoritmo: `aes-256-gcm`.
  - **IV (Initialization Vector):** `12 bytes` gerados com `crypto.randomBytes(12)` **a cada cifragem e para cada campo separadamente**. **Nunca reutilizar IV** com a mesma chave (nem na criação, nem no update, nem entre senha e observação).
  - **AAD (Additional Authenticated Data):** `Buffer.from(itemId, 'utf8')`. Vincula o texto cifrado ao `id` da linha, impedindo que alguém com acesso ao banco copie o blob criptografado de um item para outro.
  - **AuthTag:** `16 bytes` retornados por `cipher.getAuthTag()`, validados automaticamente em `decipher.final()`.
- **Snippet oficial de referência (`api/src/modules/crypto/crypto.service.ts`):**

```ts
import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

export interface EncryptedPayload {
  ciphertext: Buffer;
  iv: Buffer;
  authTag: Buffer;
}

export function encryptField(plaintext: string, key: Buffer, itemId: string): EncryptedPayload {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  cipher.setAAD(Buffer.from(itemId, 'utf8'));
  const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return { ciphertext, iv, authTag };
}

export function decryptField(payload: EncryptedPayload, key: Buffer, itemId: string): string {
  const decipher = createDecipheriv('aes-256-gcm', key, payload.iv);
  decipher.setAAD(Buffer.from(itemId, 'utf8'));
  decipher.setAuthTag(payload.authTag);
  return Buffer.concat([decipher.update(payload.ciphertext), decipher.final()]).toString('utf8');
}
```

- **Princípio do menor privilégio na entrega:**
  - `GET /api/vault/items` e `GET /api/vault/items/:id` **nunca** retornam `password` nem `notes` descriptografados (retornam no máximo metadados como `hasNotes: boolean`).
  - Somente `GET /api/vault/items/:id/secret` descriptografa e devolve `{ password, notes }` sob demanda, quando o usuário clica em **Ver** ou **Copiar**.

### 9.5. Reset de senha mestra via CLI (Modelo A)

- Como a chave do cofre (`VAULT_ENCRYPTION_KEY`) fica no `.env` e **não** é derivada da senha mestra (Modelo A), é possível redefinir a senha mestra sem perder os itens do cofre.
- **Execução local (Docker):** `docker compose exec api npm run cli:reset-password`
- **Execução dev (host):** `npm run cli:reset-password -w api`
- **Comportamento obrigatório da CLI (`api/src/cli/reset-password.ts`):**
  1. Verifica se existe usuário cadastrado; se não existir, orienta usar `/setup`.
  2. Solicita a nova senha mestra **2 vezes no terminal sem eco** (ocultando caracteres digitados).
  3. Valida política (12–128 chars) e igualdade entre as duas digitações.
  4. Gera novo hash **Argon2id**.
  5. Atualiza `users.password_hash` e `password_changed_at`, e **apaga todas as sessões ativas** (`sessions`) em transação única.
  6. Exibe confirmação sem imprimir a senha nem o hash.

### 9.6. Endurecimento HTTP, Logs e Segredos

- `app.use(helmet())` ativo no `main.ts`.
- `ValidationPipe` global: `{ whitelist: true, forbidNonWhitelisted: true, transform: true }`.
- Interceptor/Header global nas rotas `/api/**`: `Cache-Control: no-store, no-cache, must-revalidate, private` e `Pragma: no-cache` (impede o navegador de cachear senhas em disco).
- **`nestjs-pino` com `redact` obrigatório:**
  - Caminhos redigidos: `['req.headers.cookie', 'res.headers["set-cookie"]', '*.password', '*.masterPassword', '*.currentPassword', '*.newPassword', '*.notes', '*.token', '*.tokenHash']`.
  - **Proibido** logar valores descriptografados, `VAULT_ENCRYPTION_KEY`, `DATABASE_URL` com credenciais ou corpo bruto de requisições de auth/vault.
- `.env` fora do Git + verificação automática com **Gitleaks** no CI.

### 9.7. Modelo de ameaças resumido (v1)

| Ameaça                                                        |   Mitigada na v1?   | Como                                                                                      |
| :------------------------------------------------------------ | :-----------------: | :---------------------------------------------------------------------------------------- |
| Terceiro usa o computador deixado desbloqueado por minutos    |       **Sim**       | Auto-lock em 5 min (idle), limpeza da store Pinia, ocultação após 30s                     |
| Site malicioso aberto em outra aba tenta chamar a API (CSRF)  |       **Sim**       | Cookie `SameSite=Strict`, same-origin proxy, header `X-Requested-With`, check de `Origin` |
| Injeção de script (XSS) tenta roubar cookie de sessão         | **Parcial / Forte** | Cookie `HttpOnly` inacessível ao JS + validação/escape padrão do Vue + Helmet             |
| Vazamento apenas do dump do banco de dados (`pg_dump`)        |       **Sim**       | Senha mestra em Argon2id; senhas e notas em AES-256-GCM; chave apenas no `.env`           |
| Atacante com acesso total à máquina local (lê `.env` + banco) |       **Não**       | Limitação documentada do Modelo A (trade-off explícito para suportar reset CLI)           |
| Malware / Keylogger no sistema operacional do usuário         |       **Não**       | Fora do alcance de qualquer aplicação web local                                           |

### 9.8. Checklist de segurança obrigatório em todo PR

- [ ] Nenhuma rota nova ficou aberta sem `@Public()` intencional e justificado.
- [ ] Nenhum segredo (`.env`, chave, senha, token) aparece em logs, respostas de listagem, testes ou commits.
- [ ] Toda entrada externa passa por DTO com `class-validator` no back e Zod no front.
- [ ] Toda operação de cifra gera novo IV aleatório de 12 bytes e vincula `itemId` no AAD.
- [ ] Nenhuma porta no Docker Compose foi publicada em `0.0.0.0` (sempre `127.0.0.1`).

---

## 10. Contrato e convenções da API REST

### 10.1. Padrões gerais

- **Base URL (via proxy do front):** `/api`
- **Formato:** JSON em `camelCase`; datas em **ISO 8601 UTC** (`2026-12-12T14:30:00.000Z`); IDs em **UUID v4**.
- **Envelope padrão de erro (`HttpExceptionFilter` global):**

```json
{
  "statusCode": 400,
  "error": "Bad Request",
  "message": "A senha mestra deve ter entre 12 e 128 caracteres.",
  "details": [{ "field": "masterPassword", "constraints": ["minLength"] }],
  "path": "/api/setup",
  "timestamp": "2026-12-12T14:30:00.000Z",
  "requestId": "c2a8f7c4-..."
}
```

- **Códigos HTTP usados:** `200 OK`, `201 Created`, `204 No Content`, `400 Bad Request`, `401 Unauthorized`, `403 Forbidden`, `404 Not Found`, `409 Conflict`, `429 Too Many Requests`, `500 Internal Server Error`.

### 10.2. Tabela completa de endpoints da v1

| Método   | Rota                            |      Auth?      | CSRF Header? | Throttle? | Resumo do comportamento                                                                                                                                          |
| :------- | :------------------------------ | :-------------: | :----------: | :-------: | :--------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET`    | `/api/health`                   | Não (`@Public`) |     Não      |    Não    | Retorna `{ status: "ok", database: "up", timestamp }`.                                                                                                           |
| `GET`    | `/api/setup/status`             | Não (`@Public`) |     Não      |    Não    | Retorna `{ initialized: boolean }`.                                                                                                                              |
| `POST`   | `/api/setup`                    | Não (`@Public`) |     Sim      |    Sim    | Cria usuário único (`displayName`, `masterPassword`), já cria sessão + cookie (`201`). `409` se já inicializado.                                                 |
| `POST`   | `/api/auth/login`               | Não (`@Public`) |     Sim      | **5/min** | Valida Argon2id; cria sessão, seta cookie `omnikey_sid`, retorna `{ user, expiresAt }`.                                                                          |
| `POST`   | `/api/auth/logout`              |       Sim       |     Sim      |    Não    | Remove sessão atual do banco e limpa cookie (`204`).                                                                                                             |
| `GET`    | `/api/auth/session`             |       Sim       |     Não      |    Não    | Retorna `{ user: { id, displayName }, expiresAt, absoluteExpiresAt }` (renova sliding).                                                                          |
| `POST`   | `/api/auth/refresh`             |       Sim       |     Sim      |    Não    | Renova explicitamente o idle timeout (`expiresAt = now + 5min`) respeitando `absoluteExpiresAt`.                                                                 |
| `POST`   | `/api/auth/change-password`     |       Sim       |     Sim      |    Sim    | Exige `currentPassword` + `newPassword`; atualiza hash e invalida outras sessões.                                                                                |
| `GET`    | `/api/vault/items`              |       Sim       |     Não      |    Não    | Lista paginada **sem segredos**. Query: `search`, `tags` (CSV), `favorite` (`true`), `sort` (`name` \| `updatedAt`), `page` (`1`), `pageSize` (`50`, máx `100`). |
| `POST`   | `/api/vault/items`              |       Sim       |     Sim      |    Não    | Cria item (`name`, `url?`, `username?`, `password`, `notes?`, `isFavorite?`, `tags?`). Cifra senha e notas (`201`).                                              |
| `GET`    | `/api/vault/items/:id`          |       Sim       |     Não      |    Não    | Retorna metadados do item (`hasNotes`, tags, datas), **sem senha/notas**.                                                                                        |
| `PATCH`  | `/api/vault/items/:id`          |       Sim       |     Sim      |    Não    | Atualiza campos informados; se `password` ou `notes` mudar, gera novo IV e re-cifra; limpa tags órfãs.                                                           |
| `DELETE` | `/api/vault/items/:id`          |       Sim       |     Sim      |    Não    | Remove o item e limpa tags órfãs (`204`).                                                                                                                        |
| `GET`    | `/api/vault/items/:id/secret`   |       Sim       |     Não      |    Não    | Descriptografa e retorna `{ id, password, notes }`. Único endpoint que devolve segredo.                                                                          |
| `PATCH`  | `/api/vault/items/:id/favorite` |       Sim       |     Sim      |    Não    | Define ou alterna `{ isFavorite: boolean }`.                                                                                                                     |
| `GET`    | `/api/tags`                     |       Sim       |     Não      |    Não    | Lista todas as tags em uso ordenadas por nome + contagem de itens (`{ id, name, itemCount }`).                                                                   |

### 10.3. Exemplos de payload (principais contratos)

**`POST /api/vault/items` (Request):**

```json
{
  "name": "GitHub",
  "url": "https://github.com",
  "username": "ecarllos",
  "password": "Exemplo!Senha#Forte99",
  "notes": "Conta principal open-source",
  "isFavorite": true,
  "tags": ["dev", "trabalho"]
}
```

**`GET /api/vault/items?search=git&tags=dev&favorite=true` (Response `200`):**

```json
{
  "items": [
    {
      "id": "9f6b4b38-7f6a-4f7c-8e2e-9b9d3b8b2f10",
      "name": "GitHub",
      "url": "https://github.com",
      "username": "ecarllos",
      "hasNotes": true,
      "isFavorite": true,
      "tags": [
        { "id": "3c1b...", "name": "dev" },
        { "id": "8a4f...", "name": "trabalho" }
      ],
      "lastCopiedAt": null,
      "createdAt": "2026-12-12T14:30:00.000Z",
      "updatedAt": "2026-12-12T14:30:00.000Z"
    }
  ],
  "meta": {
    "page": 1,
    "pageSize": 50,
    "total": 1,
    "totalPages": 1
  }
}
```

---

## 11. Fluxos principais e regras de negócio

### 11.1. Primeiro acesso (Setup Inicial vs. Banco Inicializado)

```mermaid
flowchart TD
    A["Usuário acessa qualquer rota no navegador"] --> B["Middleware global Nuxt consulta GET /api/setup/status"]
    B --> C{"initialized === true?"}
    C -- "Não (banco vazio)" --> D["Redireciona para /setup"]
    D --> E["Usuário preenche Nome + Senha Mestra (2x)"]
    E --> F["POST /api/setup -> cria User (singleton=true) + Session + Cookie HttpOnly"]
    F --> G["Redireciona para / (Cofre)"]
    C -- "Sim" --> H{"Usuário tem sessão válida?"}
    H -- "Não" --> I["Redireciona para /login"]
    H -- "Sim" --> J["Acessa a rota solicitada (exceto /setup e /login que redirecionam para /)"]
```

**Regras:**

- Se `initialized === true`, qualquer tentativa de acessar `/setup` redireciona para `/login` (ou `/` se já autenticado), e `POST /api/setup` retorna `409 Conflict`.
- No primeiro cadastro bem-sucedido, o usuário já recebe o cookie `omnikey_sid` e entra direto no cofre.

### 11.2. Ciclo de vida da sessão e Auto-lock (5 minutos)

```mermaid
sequenceDiagram
    actor U as "Usuário"
    participant FE as "Front-end (Nuxt)"
    participant BE as "Back-end (NestJS)"
    participant DB as "PostgreSQL"

    U->>FE: "Envia senha mestra em /login"
    FE->>BE: "POST /api/auth/login (X-Requested-With: OmniKey)"
    BE->>DB: "Verifica Argon2id e insere Session (idle 5m / abs 8h)"
    BE-->>FE: "200 OK + Set-Cookie omnikey_sid (HttpOnly) + X-Session-Expires-At"
    FE->>FE: "Inicia contador regressivo com base em X-Session-Expires-At"

    loop "Atividade normal antes de 5 min"
        U->>FE: "Navega, busca ou abre item"
        FE->>BE: "GET /api/vault/items"
        BE->>DB: "Valida expiresAt/absoluteExpiresAt e renova expiresAt = now + 5m"
        BE-->>FE: "200 OK + novo X-Session-Expires-At"
        FE->>FE: "Atualiza timer local"
    end

    Note over FE: "Faltam 60s para expirar"
    FE->>U: "Exibe modal: 'Sessão expira em 60s' + botão 'Continuar conectado'"
    alt "Usuário clica em Continuar conectado"
        FE->>BE: "POST /api/auth/refresh"
        BE-->>FE: "200 OK + novo X-Session-Expires-At"
    else "Tempo zera ou API retorna 401"
        FE->>FE: "Limpa Pinia (itens, segredos revelados, busca) e redireciona /login?locked=1"
    end
```

- **Logout manual:** `POST /api/auth/logout` exclui o registro de `Session` no PostgreSQL, limpa o cookie `omnikey_sid`, limpa a store Pinia e redireciona para `/login`.

### 11.3. Cofre (CRUD, Ver/Copiar, Favoritos, Tags e Busca combinada)

- **Criação e edição:** campos `name` (obrigatório, máx 100), `url` (opcional, máx 2048, validar protocolo `http:`/`https:` quando preenchida), `username` (opcional, máx 255), `password` (obrigatório na criação, máx 512), `notes` (opcional, máx 5000), `isFavorite` (boolean), `tags` (array de até 10 strings, máx 30 chars cada).
- **Normalização de tags:** `name.trim()` preservado para exibição na primeira criação; `nameNormalized = name.trim().toLowerCase()` usado para deduplicação e filtro.
- **Ver e Copiar em 1 clique:**
  1. Ao clicar em **Ver** ou **Copiar**, o front chama `GET /api/vault/items/:id/secret` (se ainda não estiver em memória no componente atual).
  2. Ao clicar em **Copiar**, grava no `navigator.clipboard.writeText(secret)` e atualiza `lastCopiedAt` (opcionalmente via chamada leve ou junto do `secret`), exibindo toast `"Senha copiada! Área de transferência será limpa em 30s."`.
  3. **Ocultação e limpeza automática (30s):** após `30 segundos`, o componente volta a mascarar a senha na tela e tenta limpar o clipboard (`navigator.clipboard.writeText('')` se a aba estiver em foco — melhor esforço permitido pelos navegadores).
- **Exclusão:** exige modal de confirmação explícita (`"Tem certeza que deseja apagar <nome>? Esta ação não pode ser desfeita."`).
- **Busca combinada (`GET /api/vault/items`):** todos os filtros aplicados juntos com operador lógico **AND**:
  - `search`: `name` contém o termo (`mode: 'insensitive'`).
  - `favorite=true`: somente `isFavorite = true`.
  - `tags=a,b`: o item deve possuir **todas** as tags informadas (`every` na relação `tags`).

### 11.4. Gerador Automático de Senhas (Web Crypto no Front-end)

- **Onde roda:** exclusivamente no **Front-end** usando `window.crypto.getRandomValues` (Web Crypto API). **Por quê:** a senha gerada não precisa trafegar pela rede antes de o usuário decidir salvá-la, funciona mesmo com API ocupada e garante aleatoriedade criptográfica nativa do navegador.
- **Regras do algoritmo (`web/app/utils/password-generator.ts`):**
  - **100% aleatório:** proibido usar nome do usuário, nome do serviço, data ou palavras previsíveis.
  - **Controles:**
    - Tamanho: `4` a `128` caracteres (padrão `20`).
    - Conjuntos ativáveis: Maiúsculas (`A-Z`), Minúsculas (`a-z`), Números (`0-9`), Símbolos (`!@#$%^&*()-_=+[]{};:,.?`).
    - Opção: **Excluir caracteres ambíguos** (`0`, `O`, `o`, `1`, `l`, `I`).
    - **Presets rápidos:**
      - `Forte` (padrão): tamanho `20`, todos os 4 conjuntos, sem ambíguos desmarcado ou conforme preferência.
      - `Sem símbolos`: tamanho `16`, maiúsculas + minúsculas + números.
      - `PIN numérico`: tamanho `6`, somente números.
  - **Garantia de composição + ausência de viés:**
    1. Garante **pelo menos 1 caractere** aleatório de cada conjunto habilitado (quando `length >= qtd_conjuntos`).
    2. Preenche os caracteres restantes sorteando do conjunto unido.
    3. Embaralha toda a sequência com **Fisher-Yates** usando `randomInt(max)` via **rejection sampling** (sem viés de módulo `%`).
    4. Calcula entropia estimada em bits: `Math.round(length * Math.log2(poolSize))`.

**Snippet oficial de referência (`randomInt` sem viés de módulo):**

```ts
export function randomInt(max: number): number {
  if (max <= 0 || !Number.isInteger(max)) {
    throw new Error('max must be a positive integer');
  }
  const limit = Math.floor(0x100000000 / max) * max;
  const buf = new Uint32Array(1);
  let x: number;
  do {
    crypto.getRandomValues(buf);
    x = buf[0]!;
  } while (x >= limit);
  return x % max;
}
```

### 11.5. Reset de senha via CLI

- Executado apenas localmente por quem tem acesso ao terminal/host (`npm run cli:reset-password -w api` ou via `docker compose exec api ...`).
- Redefine `User.passwordHash`, invalida todas as `Session`s e mantém intactos todos os `VaultItem`s (Modelo A).

---

## 12. Front-end (Nuxt 4 em modo SPA)

### 12.1. Configuração obrigatória (`web/nuxt.config.ts`)

- `ssr: false` (obrigatório: modo SPA).
- `future: { compatibilityVersion: 4 }` (se estiver usando Nuxt 3.15+ em transição) ou Nuxt 4 nativo com diretório `app/`.
- Módulos: `@nuxt/ui`, `@pinia/nuxt`, `@nuxt/eslint`.
- Proxy same-origin:
  ```ts
  const apiProxyTarget = process.env.NUXT_API_PROXY_TARGET || 'http://localhost:3001';

  export default defineNuxtConfig({
    ssr: false,
    modules: ['@nuxt/ui', '@pinia/nuxt', '@nuxt/eslint'],
    routeRules: {
      '/api/**': {
        proxy: `${apiProxyTarget}/api/**`,
      },
    },
  });
  ```

### 12.2. Páginas da v1 (`web/app/pages/`)

| Rota          | Arquivo                | Acesso                                     | Responsabilidade                                                                                       |
| :------------ | :--------------------- | :----------------------------------------- | :----------------------------------------------------------------------------------------------------- |
| `/setup`      | `pages/setup.vue`      | Somente se `!initialized`                  | Cadastro inicial do usuário único + senha mestra (2x) + explicação de backup do `.env`.                |
| `/login`      | `pages/login.vue`      | Somente se `initialized && !authenticated` | Login com senha mestra + alerta quando redirecionado por `?locked=1`.                                  |
| `/`           | `pages/index.vue`      | Autenticado                                | Lista do cofre, barra de busca, filtro de tags, filtro de favoritos, botões copiar/ver/editar/excluir. |
| `/items/new`  | `pages/items/new.vue`  | Autenticado                                | Criação de item com botão embutido **"Gerar senha"** (abre modal do gerador).                          |
| `/items/[id]` | `pages/items/[id].vue` | Autenticado                                | Detalhes, revelação sob demanda (auto-esconde 30s), edição e exclusão com confirmação.                 |
| `/generator`  | `pages/generator.vue`  | Autenticado                                | Página dedicada do gerador de senhas com presets e cálculo de entropia.                                |

### 12.3. Composables e Stores (`web/app/`)

- **`composables/useApi.ts`:** wrapper único sobre `$fetch`:
  - Define `credentials: 'include'`.
  - Em `POST`, `PUT`, `PATCH`, `DELETE`, injeta o header `X-Requested-With: OmniKey`.
  - Lê o header de resposta `X-Session-Expires-At` e atualiza o timestamp na store `session`.
  - Ao receber HTTP `401` (fora de `/login` e `/setup`), chama `sessionStore.forceLock()` e redireciona para `/login?locked=1`.
- **`stores/session.ts`:** guarda `user` (`{ id, displayName } | null`), `initialized` (`boolean | null`), `expiresAt` (`number | null`), e método `clear()` que também invoca `useVaultStore().$reset()`.
- **`stores/vault.ts`:** guarda lista de metadados de itens, filtros ativos e tags; **nunca** persiste senhas descriptografadas em `localStorage` ou `sessionStorage`.
- **`composables/useAutoLock.ts`:** monitora `expiresAt` a cada 1 segundo no layout autenticado; exibe modal de aviso aos `60s` restantes e executa o lock automático ao atingir `0`.
- **`composables/useClipboard.ts`:** copia texto, dispara timer de 30s para limpar o clipboard (melhor esforço) e controla estado `"Copiado!"`.
- **`middleware/auth.global.ts`:** garante a ordem: `setupStatus` → `/setup` (se não inicializado) → `/login` (se sem sessão) → rota protegida.

### 12.4. Acessibilidade e UX obrigatórias

- Todo input tem `<label>` explícito e `autocomplete` correto (`current-password` no login, `new-password` no setup/gerador, `off` nos campos sensíveis do cofre quando aplicável).
- Botões de ícone (ver/esconder senha, copiar, favoritar, apagar) devem ter `aria-label` claro em pt-BR.
- Contraste mínimo WCAG AA (4.5:1) no tema padrão e navegação funcional por teclado (`Tab`, `Enter`, `Esc` fechando modais).

---

## 13. Fase 3 — Infraestrutura local e segredos

Execute após finalizar a Fase 2.

- [ ] **3.1. Criar `.env.example` na raiz** copiando exatamente o conteúdo do **Apêndice A**.
- [ ] **3.2. Criar `docker-compose.dev.yml` na raiz** contendo apenas o serviço `db` (`postgres:17-alpine`) publicado exclusivamente em `127.0.0.1:5432:5432`, com volume nomeado `omnikey_pgdata_dev` e `healthcheck` (`pg_isready`).
- [ ] **3.3. Criar `docker-compose.yml` na raiz** conforme o **Apêndice B** (serviços `db`, `api`, `web` completos para quem clonar o repo).
- [ ] **3.4. Gerar o `.env` local (nunca commitar):**
  ```powershell
  Copy-Item .env.example .env
  node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
  ```
  Cole a chave gerada em `VAULT_ENCRYPTION_KEY=` no `.env` e defina uma senha local em `POSTGRES_PASSWORD=` (refletindo a mesma senha na `DATABASE_URL`).
- [ ] **3.5. Subir o banco de dev e verificar saúde:**
  ```powershell
  docker compose -f docker-compose.dev.yml up -d
  docker compose -f docker-compose.dev.yml ps
  ```
  Saída esperada: container `db` com status `healthy`.
- [ ] **3.6. Conferir que o `.env` está ignorado pelo Git:**
  ```powershell
  git status --ignored
  ```
  `.env` deve aparecer em `Ignored files`, **nunca** em `Untracked files`.

---

## 14. Fase 4 — Esqueleto do Back-end (NestJS)

Execute na ordem exata abaixo para construir a base do `api/` antes de qualquer feature de negócio.

- [ ] **4.1. Criar a aplicação NestJS em `api/`:**
  ```powershell
  npx @nestjs/cli@11 new api --package-manager npm --skip-git --strict
  ```
- [ ] **4.2. Vincular ao workspace da raiz:**
  - Remover `api/.git` se existir e `api/package-lock.json` (lockfile único fica na raiz).
  - Rodar `npm install` na raiz e conferir que `api` aparece em `npm query .workspace`.
- [ ] **4.3. Instalar dependências oficiais do Back-end:**
  - Runtime: `@nestjs/config`, `@nestjs/throttler`, `@prisma/client@7.10.1`, `@prisma/adapter-pg@7.10.1`, `pg`, `dotenv`, `argon2`, `class-validator`, `class-transformer`, `cookie-parser`, `helmet`, `nestjs-pino`, `pino-http`, `zod` (para validar env).
  - Dev/Test: `prisma@7.10.1`, `@types/pg`, `@types/cookie-parser`, `supertest`, `@types/supertest`, `pino-pretty`.
  > **Atenção:** Fixe `@7.10.1` (ou `^7.10.1`) ao instalar `prisma`, `@prisma/client` e `@prisma/adapter-pg`, pois a tag `latest` no npm pode puxar `8.0.0-rc.*`.
- [ ] **4.4. Configurar ESLint e TypeScript em `api/`:**
  - Garantir `tsconfig.json` com `"strict": true`, `"noUncheckedIndexedAccess": true`, `"noImplicitReturns": true`.
  - Integrar Prettier da raiz no `api/eslint.config.mjs` e proibir `@typescript-eslint/no-explicit-any`.
- [ ] **4.5. Implementar módulo `config` (`api/src/modules/config/`):**
  - Ler `.env` da raiz (em dev) ou variáveis de ambiente (no Docker).
  - Validar todas as variáveis do Apêndice A com Zod; validar que `Buffer.from(VAULT_ENCRYPTION_KEY, 'base64').length === 32`.
- [ ] **4.6. Configurar Prisma 7 (`api/prisma.config.ts` e `api/prisma/schema.prisma`) e criar migration inicial:**
  - Criar `api/prisma.config.ts` e `api/prisma/schema.prisma` (sem `url` no `schema.prisma`, com `output = "../src/generated/prisma"` e `moduleFormat = "cjs"`) conforme a Seção 8.2.
  - Rodar:
    ```powershell
    npx prisma migrate dev --name init_schema -w api
    npx prisma generate -w api
    ```
- [ ] **4.7. Implementar `PrismaModule` (`api/src/modules/prisma/`):** global, instanciando `PrismaClient` de `src/generated/prisma/client` com `PrismaPg` (`@prisma/adapter-pg`), `onModuleInit` e `onModuleDestroy`.
- [ ] **4.8. Implementar `HealthModule` (`GET /api/health`):** marcado com `@Public()`, executa `SELECT 1` no PostgreSQL e devolve `{ status: 'ok', database: 'up', timestamp }`.
- [ ] **4.9. Configurar `main.ts` e camada `common/`:**
  - `app.setGlobalPrefix('api')`
  - `app.use(helmet())`
  - `app.use(cookieParser())`
  - `app.enableCors({ origin: corsOrigin, credentials: true, exposedHeaders: ['X-Session-Expires-At'] })`
  - `app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))`
  - `nestjs-pino` com `redact` completo (Seção 9.6).
  - `HttpExceptionFilter` global com envelope padrão (Seção 10.1).
  - Interceptor global de `Cache-Control: no-store`.
  - Stub estrutural de `SessionGuard` (bloqueando por padrão tudo sem `@Public()`) e `CsrfGuard`.
- [ ] **4.10. Criar o primeiro teste unitário + e2e de health (`GET /api/health`):**
  ```powershell
  npm run test -w api
  npm run build -w api
  ```
  Critério de pronto da Fase 4: `GET http://localhost:3001/api/health` responde `200` com `database: "up"`, testes do health passam e build fecha com 0 erros.
- [ ] **4.11. Registrar a versão exata de NestJS, TypeScript e Prisma na tabela da Seção 2.**

---

## 15. Fase 5 — Esqueleto do Front-end (Nuxt 4)

- [ ] **5.1. Criar a aplicação Nuxt em `web/`:**
  ```powershell
  npx nuxi@latest init web --packageManager npm --gitInit false
  ```
  _(Remover `web/package-lock.json` se gerado; rodar `npm install` na raiz)._
- [ ] **5.2. Instalar módulos oficiais do Front-end:**
  - `@nuxt/ui`, `@pinia/nuxt`, `@nuxt/eslint`, `zod`
  - Dev/Test: `vitest`, `@vue/test-utils`, `happy-dom`, `@playwright/test`
- [ ] **5.3. Configurar `web/nuxt.config.ts`:**
  - `ssr: false`
  - Módulos `@nuxt/ui`, `@pinia/nuxt`, `@nuxt/eslint`
  - `routeRules` com proxy `/api/**` → `NUXT_API_PROXY_TARGET` (padrão `http://localhost:3001`).
  - `typescript: { strict: true, typeCheck: true }`.
- [ ] **5.4. Criar estrutura de pastas `web/app/`:**
  - `layouts/default.vue`, `layouts/auth.vue`
  - `composables/useApi.ts` (já com `credentials: 'include'` e header `X-Requested-With: OmniKey`)
  - `stores/session.ts`, `stores/vault.ts`
  - `pages/index.vue` temporária exibindo status da API consumindo `GET /api/health` via proxy `/api/health`.
- [ ] **5.5. Verificar lint, typecheck, build e proxy em dev:**
  ```powershell
  npm run lint -w web
  npm run typecheck -w web
  npm run build -w web
  ```
- [ ] **5.6. Registrar a versão exata de Nuxt na tabela da Seção 2.**

---

## 16. Fase 6 — Estratégia de testes e cobertura

### 16.1. Pirâmide de testes oficial

| Camada                   | Ferramenta       | O que testar obrigatoriamente                                                                                                                                                                            | Meta mínima                                  |
| :----------------------- | :--------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | :------------------------------------------- |
| **Unitário (Back-end)**  | Jest             | `CryptoService` (cifra/decifra, IV único, falha com AAD/tag adulterado), `AuthService` (hash, política de senha, idle/abs timeout), `VaultService`, `TagsService` (órfãs)                                | **100%** em `crypto`; **≥ 80%** nos services |
| **Integração / E2E API** | Jest + Supertest | Endpoints reais contra banco PostgreSQL de teste (`omnikey_test`): setup único (`409` na 2ª chamada), login throttle (`429`), CSRF sem header (`403`), listagem sem segredos, `/secret` retornando senha | 100% dos endpoints críticos                  |
| **Unitário (Front-end)** | Vitest           | `password-generator.ts` (todos os presets, tamanho, remoção de ambíguos, garantia de conjuntos, `randomInt`), `useAutoLock`, `useClipboard`                                                              | **100%** em `password-generator.ts`          |
| **E2E Navegador**        | Playwright       | Fluxo completo real: setup → criar item → buscar/filtrar → revelar/copiar → auto-lock / logout → login                                                                                                   | 1 suíte smoke cobrindo jornada principal     |

### 16.2. Banco de testes isolado

- Os testes E2E do back-end **nunca** rodam contra o banco de desenvolvimento.
- Criar segundo database `omnikey_test` no Postgres (ou usar `DATABASE_URL` dedicada nos scripts `test:e2e` com limpeza entre suítes).

### 16.3. Checklist da Fase 6

- [ ] **6.1.** Configurar `npm run test` (unit) e `npm run test:e2e` no `api/package.json`.
- [ ] **6.2.** Configurar `npm run test` (Vitest) no `web/package.json`.
- [ ] **6.3.** Criar teste unitário inicial em ambos os workspaces confirmando que os runners executam do zero com exit code `0`.

---

## 17. Fase 7 — CI/CD, segurança contínua e proteção de branch

### 17.1. Pipeline oficial (`.github/workflows/ci.yml`)

Disparado em **todo `pull_request` para `main`** e **todo `push` na `main`**:

1. `actions/checkout@v4` (com `fetch-depth: 0` para Gitleaks)
2. `actions/setup-node@v4` lendo `.nvmrc` + `cache: 'npm'`
3. `npm ci`
4. `npx prisma generate -w api` _(obrigatório antes de lint/typecheck, pois `api/src/generated/prisma/` é ignorado no Git)_
5. `npm run format:check`
6. `npm run lint`
7. `npm run typecheck`
8. Subir service `postgres:17-alpine` + `npx prisma migrate deploy -w api` + `npm run test -w api` + `npm run test:e2e -w api`
9. `npm run test -w web`
10. `npm run build` (back + front)
11. `npm audit --audit-level=high`
12. `gitleaks/gitleaks-action@v2` (escaneamento de segredos)

### 17.2. Dependabot (`.github/dependabot.yml`)

- Atualizações semanais (`weekly`) agrupadas para: `npm` (`/`), `github-actions` (`/`) e `docker` (`/api` e `/web`).

### 17.3. Proteção da branch `main` (GitHub Settings → Rulesets / Branch protection)

- [ ] **7.1.** Criar `.github/workflows/ci.yml` e `.github/dependabot.yml`.
- [ ] **7.2.** Abrir o PR da fundação e confirmar **todos os checks verdes** no GitHub Actions.
- [ ] **7.3.** Ativar regra de proteção na `main`:
  - Exigir Pull Request antes do merge (`Require a pull request before merging`).
  - Exigir checks do CI passando (`Require status checks to pass before merging` — marcar o job do `ci.yml`).
  - Bloquear force push e exclusão da branch `main`.
  - Exigir histórico atualizado antes do merge (`Require branches to be up to date`).

---

## 18. Fase 8 — Walking Skeleton (Marco "Base Pronta")

Antes de escrever qualquer funcionalidade de negócio (setup, login ou cofre), valide que **toda a fundação sobe com um único comando**, exatamente como o usuário final vai usar ao clonar o repositório.

- [ ] **8.1.** Criar `api/Dockerfile` (multi-stage: builder gera `prisma generate` e compila TS; runner em `node:<versao>-alpine` com usuário não-root `node` copia `dist/`, `node_modules/`, `prisma.config.ts` e `prisma/` e executa `npx prisma migrate deploy && node dist/main`).
- [ ] **8.2.** Criar `web/Dockerfile` (multi-stage: builder roda `npm run build`; runner em `node:<versao>-alpine` com usuário não-root `node`, executa `node .output/server/index.mjs`).
- [ ] **8.3.** Rodar o stack completo do zero:
  ```powershell
  docker compose down -v
  docker compose up --build
  ```
- [ ] **8.4.** Acessar `http://localhost:3000` no navegador e confirmar que a tela inicial exibe **"API & Banco: OK"** retornado pelo proxy `/api/health` → NestJS → PostgreSQL.
- [ ] **8.5.** Rodar na raiz:
  ```powershell
  npm run format:check
  npm run lint
  npm run typecheck
  npm run test
  npm run build
  ```
- [ ] **8.6.** Criar a tag inicial da fundação **`v0.1.0`** na `main` após o merge do PR do Walking Skeleton.

> **Marco alcançado:** somente após concluir **todos os itens 8.1 a 8.6**, inicie os Épicos da Seção 19.

---

## 19. Roadmap de desenvolvimento pós-base

Cada épico vira **1 ou mais PRs pequenos** na ordem abaixo. Só avance para o próximo após o anterior estar mergeado na `main` com CI verde.

| Ordem  | Épico                                       | Branch sugerida                  | Critérios de aceite objetivos                                                                                                                                                                                                                                                                                                                  |
| :----: | :------------------------------------------ | :------------------------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **E1** | **Setup + Auth + Sessão**                   | `feat/auth-session`              | `GET /api/setup/status`, `POST /api/setup` (trava `singleton`), `POST /api/auth/login` (Argon2id + throttle 5/min), `POST /api/auth/logout`, `GET /api/auth/session`, `POST /api/auth/refresh`; cookie `HttpOnly + SameSite=Strict`; `SessionGuard` + `CsrfGuard`; telas `/setup`, `/login` e `auth.global.ts`; testes unitários e E2E da API. |
| **E2** | **Crypto + CRUD do Cofre**                  | `feat/vault-crud`                | `CryptoService` (AES-256-GCM + AAD = `itemId`, 100% testado); `POST/GET/PATCH/DELETE /api/vault/items`; `GET /api/vault/items/:id/secret`; listagem nunca devolve segredo; telas `/`, `/items/new`, `/items/[id]`; ver/esconder senha + copiar em 1 clique com limpeza após 30s; confirmação de exclusão.                                      |
| **E3** | **Tags, Favoritos e Busca**                 | `feat/vault-search-tags`         | `PATCH /api/vault/items/:id/favorite`, `GET /api/tags`; criação e normalização de tags no CRUD; remoção automática de tags órfãs; busca combinada (`search` + `tags` + `favorite`); filtros reativos na tela `/`.                                                                                                                              |
| **E4** | **Gerador Automático de Senhas**            | `feat/password-generator`        | `password-generator.ts` com `crypto.getRandomValues` + `randomInt` sem viés + Fisher-Yates (100% testado no Vitest); presets (`Forte`, `Sem símbolos`, `PIN numérico`), excluir ambíguos, medidor de entropia; página `/generator` e modal integrado em `/items/new` e `/items/[id]`.                                                          |
| **E5** | **Auto-lock UX e Limpeza de Estado**        | `feat/auto-lock-ux`              | Interceptor `X-Session-Expires-At` + sliding expiration no back; `useAutoLock.ts` no front com contador visual, modal de aviso aos 60s com botão "Continuar conectado", limpeza total das stores Pinia e redirecionamento para `/login?locked=1` em expiração ou `401`.                                                                        |
| **E6** | **CLI de Reset + Troca de Senha**           | `feat/cli-reset-change-password` | `npm run cli:reset-password` (sem eco, Argon2id, apaga todas as sessões, mantém itens intactos); `POST /api/auth/change-password` exigindo senha atual + tela/seção de configurações no front; testes da lógica de reset/troca.                                                                                                                |
| **E7** | **Docs, Playwright E2E e Release `v1.0.0`** | `docs/release-v1`                | Suíte Playwright cobrindo setup → criar → copiar → lock → login; `README.md` passo a passo testado por alguém clonando do zero via Docker Compose; instruções de backup (`pg_dump` + `.env`); `CHANGELOG.md` fechado para `1.0.0`; tag `v1.0.0` publicada atendendo 100% do Critério de Pronto do PRD.                                         |

---

## 20. Definition of Ready (DoR) e Definition of Done (DoD)

### Definition of Ready (antes de abrir uma branch / puxar uma Issue)

- [ ] A demanda está explicitamente dentro do escopo da v1 no [PRD](./PRD.md) ou possui ADR aprovado.
- [ ] Critérios de aceite estão escritos em formato verificável na Issue.
- [ ] Contratos de API e tabelas envolvidas já conferem com as Seções 8 e 10 deste documento.

### Definition of Done (antes de clicar em "Squash and merge")

- [ ] Código segue estritamente as convenções de nomenclatura e idioma (Seção 5).
- [ ] `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run test` e `npm run build` passam 100% localmente e no CI.
- [ ] Testes novos foram adicionados cobrindo o caminho feliz, casos de borda e falhas de autorização/validação.
- [ ] Checklist de segurança da Seção 9.8 revisado e marcado no template do PR.
- [ ] Documentação atualizada caso algum comando, env ou contrato tenha sido alterado.

---

## 21. ADRs — Architecture Decision Records

As decisões estruturais abaixo são imutáveis na v1 salvo abertura de novo ADR em `docs/adr/XXXX-<titulo>.md`.

### ADR-001 — Monorepo simples com npm workspaces (`api/` + `web/`)

- **Decisão:** Manter Back-end e Front-end no mesmo repositório usando npm workspaces, sem ferramentas pesadas como Turborepo ou Nx.
- **Por quê:** Projeto open-source focado em simplicidade para clonar e contribuir; reduz atrito de setup e mantém atomicidade em PRs que cruzam API + UI.

### ADR-002 — PostgreSQL 17 + Prisma ORM em vez de SQLite ou TypeORM

- **Decisão:** Usar PostgreSQL containerizado + Prisma ORM.
- **Por quê:** Migrations declarativas e confiáveis (`prisma migrate`), tipagem gerada direto do schema, suporte nativo a `Bytes` e índices case-insensitive, além de preparar caminho limpo para evolução futura (v2+).

### ADR-003 — Sessão no banco + Cookie `HttpOnly` em vez de JWT em `localStorage`

- **Decisão:** Usar token opaco aleatório armazenado como SHA-256 no PostgreSQL e entregue via cookie `HttpOnly; SameSite=Strict`.
- **Por quê:** Permite revogação imediata no servidor (logout, reset CLI, troca de senha), implementa sliding expiration de 5 min sem reemitir tokens JWT e protege a credencial contra leitura via XSS.

### ADR-004 — Criptografia do Cofre no Modelo A (`VAULT_ENCRYPTION_KEY` no `.env`)

- **Decisão:** Cifrar senhas e observações com AES-256-GCM usando chave de 32 bytes definida no `.env` local, desacoplada da senha mestra do usuário.
- **Por quê:** Cumpre diretamente o requisito do PRD de suportar fluxo de "Esqueci minha senha" via CLI local sem destruir os itens já salvos no cofre. O trade-off (dependência crítica do backup do `.env`) é documentado explicitamente.

### ADR-005 — Gerador de senhas executando no Front-end via Web Crypto API

- **Decisão:** Gerar senhas exclusivamente no navegador com `crypto.getRandomValues` e rejection sampling.
- **Por quê:** Evita tráfego de segredos não salvos na rede, reduz latência de interação nos controles/sliders e usa fonte criptográfica nativa do navegador.

### ADR-006 — Nuxt 4 com `ssr: false` e proxy `/api/**` same-origin

- **Decisão:** Executar o Nuxt em modo SPA (`ssr: false`) fazendo proxy de `/api/**` para o NestJS.
- **Por quê:** Impede qualquer chance de renderização ou vazamento de dados do cofre em camada SSR e coloca front e API sob a mesma origem (`localhost:3000`), simplificando cookies `SameSite=Strict` e eliminando fricção de CORS.

### ADR-007 — Garantia de usuário único na v1 via coluna `singleton` no PostgreSQL

- **Decisão:** Restringir a tabela `users` a uma única linha utilizando `singleton Boolean @unique @default(true)` e omitir `userId` em `vault_items` na v1.
- **Por quê:** Garante unicidade atomicamente mesmo sob requisições simultâneas no `/api/setup`, mantendo o modelo de dados enxuto na v1 (uma migração simples adiciona `user_id` caso a v2 passe a ser multiusuário).

---

## 22. Riscos e armadilhas conhecidas

| Risco / Armadilha                                    | Consequência                                                                                                    | Prevenção obrigatória                                                                                                                  |
| :--------------------------------------------------- | :-------------------------------------------------------------------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------- |
| **Perder o arquivo `.env` (`VAULT_ENCRYPTION_KEY`)** | Impossibilidade matemática de descriptografar qualquer item do cofre.                                           | Guardar cópia segura offline do `.env` junto com o backup do `pg_dump`. Documentar com alerta vermelho no `README.md`.                 |
| **Manter TypeScript `^7.0.2` na raiz**               | Quebra de compatibilidade com NestJS 11, decorators (`experimentalDecorators`) e ecossistema Nuxt/ESLint atual. | Remover `typescript` da raiz na Fase 2 e usar exclusivamente TypeScript `5.x` nos workspaces.                                          |
| **Reutilizar IV no AES-256-GCM**                     | Quebra catastrófica da confidencialidade do modo GCM (permite recuperar XOR dos textos planos).                 | Gerar `randomBytes(12)` novo dentro de `encryptField` a cada chamada, incluindo em updates de item.                                    |
| **Logar segredos acidentalmente**                    | Senhas do usuário ou chave do cofre gravadas em stdout/Docker logs.                                             | Configurar `redact` no `nestjs-pino` (Seção 9.6), proibir `console.log` e nunca logar `body` de auth/vault nem resultado de `/secret`. |
| **Publicar portas do Docker em `0.0.0.0`**           | Outros dispositivos na rede local (Wi-Fi) alcançam o banco Postgres ou a UI local.                              | No `docker-compose*.yml`, prefixar todos os binds com `127.0.0.1:` (ex.: `"127.0.0.1:3000:3000"`).                                     |
| **Editar migration já commitada**                    | Drift de schema entre máquinas de colaboradores e falha em `prisma migrate deploy`.                             | Nunca editar migrations antigas; criar sempre uma nova migration com `prisma migrate dev`.                                             |
| **CRLF no Windows quebrando hooks / scripts Docker** | Falha em `.husky/*`, scripts shell no Alpine Linux e diffs inteiros alterados no Git.                           | Manter `core.autocrlf input` no Git e `.editorconfig` com `end_of_line = lf`.                                                          |
| **Mudanças entre versões menores do Prisma / Nuxt**  | Comandos ou configs gerados por IA desatualizada falharem na versão instalada.                                  | Seguir estritamente as versões fixadas na Seção 2 e consultar a documentação oficial da versão instalada.                              |

---

## Apêndice A — `.env.example` oficial

```dotenv
# Ambiente da aplicação (development | production | test)
NODE_ENV=development

# Back-end (NestJS)
PORT=3001
LOG_LEVEL=info
CORS_ORIGIN=http://localhost:3000
COOKIE_SECURE=false
SESSION_IDLE_MINUTES=5
SESSION_ABSOLUTE_HOURS=8

# Chave de 32 bytes em Base64 (gere com: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))")
VAULT_ENCRYPTION_KEY=SUBSTITUA_POR_UMA_CHAVE_BASE64_DE_32_BYTES

# PostgreSQL
POSTGRES_USER=omnikey
POSTGRES_PASSWORD=omnikey_local_change_me
POSTGRES_DB=omnikey
DATABASE_URL=postgresql://omnikey:omnikey_local_change_me@localhost:5432/omnikey?schema=public

# Front-end (Nuxt)
NUXT_API_PROXY_TARGET=http://localhost:3001
```

> **Nota para Docker Compose (`docker-compose.yml`):** dentro da rede interna do Compose, `DATABASE_URL` do container `api` aponta para o host `db:5432` e `NUXT_API_PROXY_TARGET` do container `web` aponta para `http://api:3001`.

---

## Apêndice B — `docker-compose.yml` oficial

```yaml
services:
  db:
    image: postgres:17-alpine
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${POSTGRES_USER:-omnikey}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD:?Defina POSTGRES_PASSWORD no .env}
      POSTGRES_DB: ${POSTGRES_DB:-omnikey}
    ports:
      - '127.0.0.1:5432:5432'
    volumes:
      - omnikey_pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ['CMD-SHELL', 'pg_isready -U ${POSTGRES_USER:-omnikey} -d ${POSTGRES_DB:-omnikey}']
      interval: 5s
      timeout: 5s
      retries: 10

  api:
    build:
      context: .
      dockerfile: api/Dockerfile
    restart: unless-stopped
    depends_on:
      db:
        condition: service_healthy
    environment:
      NODE_ENV: production
      PORT: 3001
      LOG_LEVEL: ${LOG_LEVEL:-info}
      CORS_ORIGIN: ${CORS_ORIGIN:-http://localhost:3000}
      COOKIE_SECURE: ${COOKIE_SECURE:-false}
      SESSION_IDLE_MINUTES: ${SESSION_IDLE_MINUTES:-5}
      SESSION_ABSOLUTE_HOURS: ${SESSION_ABSOLUTE_HOURS:-8}
      VAULT_ENCRYPTION_KEY: ${VAULT_ENCRYPTION_KEY:?Defina VAULT_ENCRYPTION_KEY no .env}
      DATABASE_URL: postgresql://${POSTGRES_USER:-omnikey}:${POSTGRES_PASSWORD}@db:5432/${POSTGRES_DB:-omnikey}?schema=public
    ports:
      - '127.0.0.1:3001:3001'

  web:
    build:
      context: .
      dockerfile: web/Dockerfile
    restart: unless-stopped
    depends_on:
      - api
    environment:
      NODE_ENV: production
      NUXT_API_PROXY_TARGET: http://api:3001
    ports:
      - '127.0.0.1:3000:3000'

volumes:
  omnikey_pgdata:
```

---

## Apêndice C — Template oficial de Pull Request

Salvar em `.github/PULL_REQUEST_TEMPLATE.md`:

```markdown
## O que este PR faz

<!-- Resuma de forma objetiva a mudança realizada. -->

## Por quê

<!-- Referencie a Issue (ex.: Closes #12) ou o motivo técnico/de produto. -->

## Como testar

1. ...
2. ...

## Checklist obrigatório

- [ ] `npm run format:check` e `npm run lint` passaram sem erros
- [ ] `npm run typecheck` passou sem erros
- [ ] `npm run test` passou e cobre as novas regras/correções
- [ ] `npm run build` passou em `api` e `web`
- [ ] Nenhum segredo, chave, `.env` ou dado sensível foi exposto em código ou logs
- [ ] Checklist de segurança da Seção 9.8 do `docs/PLANO-FUNDACAO.md` foi verificado
```

---

## Apêndice D — Exemplos práticos de commits

### Exemplos corretos

- `chore(repo): configura npm workspaces, prettier e husky`
- `build(infra): adiciona docker compose para postgres de desenvolvimento`
- `feat(auth): implementa login com argon2id e sessao em cookie httponly`
- `feat(crypto): adiciona servico aes-256-gcm com aad por item`
- `fix(web): limpa store pinia ao expirar sessao de cinco minutos`
- `test(crypto): adiciona testes de adulteracao de authtag e aad`
- `docs(architecture): atualiza decisoes oficiais da v1`

### Exemplos errados (bloqueados pelo `commitlint` ou revisão)

- `ajustes no codigo` _(sem tipo, sem escopo, vago)_
- `Feat(Auth): Login.` _(maiúsculas e ponto final no título)_
- `feat(vault): implementou a listagem completa de todos os itens do cofre de senhas e filtros` _(passado e > 72 caracteres)_

---

## Apêndice E — Glossário técnico essencial

- **Hash (Argon2id):** transformação matemática unidirecional usada na **senha mestra**. Não pode ser revertida; só serve para verificar se a senha digitada bate com o hash salvo.
- **Salt:** valor aleatório único misturado antes do hash (o pacote `argon2` gera e embute automaticamente), impedindo ataques com tabelas pré-computadas (rainbow tables).
- **Criptografia Simétrica (AES-256-GCM):** criptografia reversível usando a mesma chave (`VAULT_ENCRYPTION_KEY`) para cifrar e decifrar as senhas salvas no cofre.
- **IV (Initialization Vector / Nonce):** bloco aleatório de 12 bytes único por cifragem. Garante que duas senhas iguais gerem textos cifrados completamente diferentes.
- **AuthTag (Tag de Autenticação):** assinatura criptográfica de 16 bytes gerada pelo modo GCM que detecta qualquer adulteração no texto cifrado ou no IV.
- **AAD (Additional Authenticated Data):** dado não cifrado autenticado junto ao GCM (aqui, o `itemId`). Impede troca de blobs cifrados entre registros diferentes do banco.
- **Sliding Expiration:** renovação automática do prazo de expiração (5 min) a cada requisição autenticada válida do usuário.
- **Cookie `HttpOnly` + `SameSite=Strict`:** cookie que o JavaScript da página não consegue ler (`HttpOnly`) e que o navegador não envia em navegações iniciadas por sites externos (`SameSite=Strict`).
- **CSRF (Cross-Site Request Forgery):** ataque em que outro site aberto no navegador tenta disparar ações usando o cookie da sua sessão. Mitigado por `SameSite=Strict`, same-origin e header `X-Requested-With`.
- **XSS (Cross-Site Scripting):** injeção de JavaScript malicioso na página. Mitigado por escape automático do Vue, validação de entradas, Helmet e `HttpOnly`.
- **SemVer (`MAJOR.MINOR.PATCH`):** padrão de versionamento (`v1.0.0`): `MAJOR` quebra compatibilidade, `MINOR` adiciona funcionalidade compatível, `PATCH` corrige bug.

---

## Apêndice F — Comandos do dia a dia (Cheat Sheet)

```powershell
# Subir apenas o PostgreSQL para trabalhar localmente com hot reload
docker compose -f docker-compose.dev.yml up -d

# Subir tudo (DB + Back-end + Front-end) simulando usuário final
docker compose up --build

# Rodar migrations em desenvolvimento
npx prisma migrate dev --name <nome-da-migration> -w api

# Abrir Prisma Studio (inspecionar banco local)
npx prisma studio -w api

# Gerar nova chave de 32 bytes Base64 para .env
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"

# Resetar senha mestra via CLI (dev local / Docker)
npm run cli:reset-password -w api
docker compose exec api npm run cli:reset-password

# Verificações antes de abrir PR
npm run format:check
npm run lint
npm run typecheck
npm run test
npm run build

# Backup e Restore manual do PostgreSQL (lembre-se de guardar o .env junto!)
docker compose exec -T db pg_dump -U omnikey omnikey > backup_omnikey.sql
Get-Content backup_omnikey.sql | docker compose exec -T db psql -U omnikey omnikey
```
