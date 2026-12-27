# Política de Segurança — OmniKey

A segurança do cofre e das credenciais dos usuários é prioridade máxima no **OmniKey**.

## Como reportar uma vulnerabilidade

**Não abra uma Issue pública** para relatar falhas de segurança (como vazamento de chave, falhas em criptografia AES-256-GCM/Argon2id, bypass de autenticação/sessão, CSRF ou XSS).

Utilize um dos canais privados abaixo:

1. **GitHub Security Advisories (preferencial):** acesse a aba **Security → Advisories → Report a vulnerability** neste repositório (`ecarllos/omini-key`).
2. **Contato direto:** envie os detalhes para o mantenedor (`ecarllos017@gmail.com`) com o assunto `[SECURITY] OmniKey — <resumo>`.

Inclua no relato:

- Descrição clara do problema e impacto potencial;
- Passos reproduzíveis (sem incluir senhas ou chaves reais);
- Sugestão de correção, se houver.

## Prazo de resposta e escopo

- **Confirmação inicial:** até **48 horas**.
- **Escopo da v1:** execução local (`localhost`) via Docker Compose ou ambiente de desenvolvimento local. Consulte o modelo de ameaças na Seção 9.7 de [docs/PLANO-FUNDACAO.md](./docs/PLANO-FUNDACAO.md).
