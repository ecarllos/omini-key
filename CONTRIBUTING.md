# Como Contribuir com o OmniKey

Obrigado pelo interesse em contribuir com o **OmniKey**! Antes de escrever código, leia a documentação oficial do projeto:

- **Produto e escopo (v1):** [docs/PRD.md](./docs/PRD.md)
- **Arquitetura resumida:** [docs/ARCHITECTURE.MD](./docs/ARCHITECTURE.MD)
- **Manual completo de fundação e convenções:** [docs/PLANO-FUNDACAO.md](./docs/PLANO-FUNDACAO.md)

## Pré-requisitos

- **Node.js LTS** (versão definida em `.nvmrc`) + **npm 10+**
- **Docker Desktop** com Docker Compose v2+
- **Git >= 2.40** (no Windows, use `git config --global core.autocrlf input`)

## Fluxo de contribuição

1. Faça um fork (ou crie uma branch a partir da `main` atualizada):
   - `feat/<slug>`, `fix/<slug>`, `chore/<slug>`, `docs/<slug>`, `refactor/<slug>`, `test/<slug>`
2. Siga rigorosamente as convenções de código (Seção 5) e de commits (Seção 6 — Conventional Commits, header ≤ 72 caracteres, descrição em pt-BR no presente):
   - Exemplo: `feat(vault): adiciona filtro combinado por tags e favoritos`
3. Mantenha PRs coesos (alvo de `150–350` linhas por PR).
4. Antes de abrir o Pull Request, valide localmente:
   ```powershell
   npm run format:check
   npm run lint
   npm run typecheck
   npm run test
   npm run build
   ```
5. Preencha integralmente o template de Pull Request, incluindo o checklist de segurança.

## Segurança e Código de Conduta

- Falhas de segurança devem ser reportadas em privado seguindo [SECURITY.md](./SECURITY.md).
- Todas as interações seguem o [CODE_OF_CONDUCT.md](./CODE_OF_CONDUCT.md).
