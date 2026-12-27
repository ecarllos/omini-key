# PRD — OmniKey (v1 · MVP)

> **Status:** Fechado para v1 (`2026-12-10`) · **Licença:** MIT (Open-Source)  
> **Autor:** Eduardo

---

## 1. Problema e Motivação

Com a frequência cada vez maior de vazamentos de dados e a quantidade de contas criadas em sites, aplicativos e bancos, lembrar de uma senha forte e diferente para cada serviço tornou-se impraticável. Muitos usuários recorrem a soluções arcaicas e inseguras (caderno, mensagens no WhatsApp) e sofrem retrabalho para localizar, recuperar ou reutilizar acessos — inclusive em serviços que exigem formatos diferentes (como senhas fortes com caracteres especiais e senhas apenas numéricas).

O **OmniKey** nasce como um projeto **open-source, gratuito e voltado para a comunidade** (sem foco em SaaS ou monetização), com o objetivo de oferecer um gerenciador de senhas simples, claro e funcional, além de servir como ambiente prático de engenharia de software e colaboração aberta no GitHub.

---

## 2. Público-Alvo da v1

- **Perfil inicial (v1):** pessoas técnicas / desenvolvedores que baixam o repositório no GitHub e executam o projeto localmente (`localhost`) no próprio computador.
- **Evolução futura:** após a v1 estável e publicada no GitHub/LinkedIn, o projeto fica aberto a feedback e contribuições da comunidade para evoluir de forma gradual.

---

## 3. Escopo do MVP (v1)

### O que ENTRA na v1

1. **Interface Web Local (`localhost`):** acesso simples e direto pelo navegador.
2. **Cofre de Senhas (1 senha por item):**
   - Criar, editar, visualizar/esconder, copiar com **1 clique** e apagar itens;
   - Campo de **observações** por item.
3. **Busca e Organização Rápida:**
   - Barra de pesquisa por **nome do site/serviço**;
   - Filtro por **tags**;
   - Filtro por **favoritos**.
4. **Gerador Automático de Senhas:**
   - Geração **100% aleatória e forte** (sem usar nome do usuário ou nome do serviço, evitando previsibilidade mesmo com o código open-source).
5. **Segurança da v1:**
   - Login protegido por senha (armazenada com **hash** unidirecional, ex.: Argon2/bcrypt);
   - Senhas do cofre armazenadas com **criptografia simétrica** (ex.: AES-256-GCM) usando chave configurada no `.env` local (**Modelo A**, permitindo fluxo de "Esqueci minha senha");
   - **Auto-lock / expiração de sessão em 5 minutos** para proteger o acesso caso o computador fique aberto.

### O que FICA DE FORA da v1

- Aplicativo mobile nativo;
- Extensão de navegador;
- Preenchimento automático (autofill);
- Compartilhamento de senhas com outras pessoas;
- Pastas hierárquicas;
- Múltiplas senhas dentro do mesmo item;
- Verificação / recuperação por e-mail _(previsto para v2)_.

---

## 4. Critério de Pronto da v1

A v1 do **OmniKey** será considerada pronta para publicação no GitHub e divulgação no LinkedIn quando:

- [ ] Banco de dados, Back-end e Front-end estiverem funcionando integrados em `localhost`;
- [ ] Todos os itens do escopo da v1 acima estiverem operando de ponta a ponta;
- [ ] Qualquer pessoa com conhecimento mínimo conseguir clonar o repositório do GitHub e subir o projeto facilmente seguindo a documentação (ex.: Docker Compose + `README.md` claro).
