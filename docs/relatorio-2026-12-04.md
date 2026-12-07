# Relatório de implementação — Matsu (612-Felipe)

**Data:** 4 de dezembro de 2026  
**Escopo do dia:** estruturação do repositório, documentação de produto, ambiente Firebase e scaffold inicial da aplicação web.

---

## 1. Resumo executivo

O projeto saiu de um repositório praticamente vazio (apenas `README.md`) para um **monorepo documentado** com contexto de negócio completo, regras para desenvolvimento e agentes, design system (fase 1) e uma **aplicação web funcional em produção** no Firebase Hosting.

Ainda não há domínio de negócio implementado (imóveis, reservas, pagamentos, operação). O que existe é **fundação**: docs, rotas por perfil, integração Firebase no cliente, login por e-mail/senha preparado e deploy automatizado.

**URL publicada (Hosting):** https://felipe-8c2b2.web.app  
**Projeto Firebase:** `felipe-8c2b2`

---

## 2. Documentação de produto e contexto

Material derivado do briefing Matsu e da demanda do cliente (Sprints 1–7 e seções 1–12), sem versionar conversas de outros produtos.

| Artefato | Finalidade |
|----------|------------|
| [entendimento-negocio-matsu.md](entendimento-negocio-matsu.md) | Visão narrativa: perfis, módulos 3.1–3.9, fluxos, pendências |
| [context.md](../context.md) | Índice mestre para devs e agentes (RBAC, entidades, MVP, escopo v1) |
| [demanda-cliente-original.md](demanda-cliente-original.md) | Texto estruturado das 7 Sprints + §1–12 do cliente |
| [sprints-mapeamento.md](sprints-mapeamento.md) | Sprint → módulo → telas (G/O/A/P) → prioridade MVP |
| [fluxos-estados-telas.md](fluxos-estados-telas.md) | Fluxo de reserva, máquinas de estado, inventário de telas |
| [regras-negocio.md](regras-negocio.md) | Regras PROP/RSV/PAY/etc., matriz RBAC, defaults CONFIG |
| [eventos-notificacoes-integracoes.md](eventos-notificacoes-integracoes.md) | Eventos de domínio, notificações, esboço `PaymentProvider` |
| [decisoes-cliente.md](decisoes-cliente.md) | Perguntas D01–D20 e decisões de engenharia |
| [glossario.md](glossario.md) | Termos PT ↔ código |
| [fontes-contexto.md](fontes-contexto.md) | Hierarquia de leitura e política de import (somente Matsu) |
| [design-system.md](design-system.md) | Fase 1: tipografia, espaçamento, layouts por perfil |

### Convenções e agentes

- [.rules](../.rules) — idioma (código EN, UI PT-BR), pastas-alvo, commits, segurança, RBAC
- [.cursor/rules/matsu.mdc](../.cursor/rules/matsu.mdc) — regra always-on no Cursor

### Observação sobre fontes externas

Foi importada apenas a **parte Matsu** de um share ChatGPT; o export bruto da conversa (que misturava outro produto) foi **removido** do repositório de propósito. Este repo documenta **somente Matsu**.

---

## 3. Decisões registradas hoje

| ID | Decisão |
|----|---------|
| D20 | Login com **e-mail e senha** (demanda do cliente) |
| E01 | Stack: TypeScript, web responsivo, **Firebase** (Auth / integração cliente; Hosting em uso) — parcial (banco relacional vs Firestore ainda em aberto, E05) |
| E02 | App único em `apps/web`, rotas por papel — scaffold concluído |

Pendências de negócio (gateway, % comissão, repasse, etc.) permanecem em `decisoes-cliente.md` como **TBD**.

---

## 4. Implementação técnica

### 4.1 Estrutura do repositório

```
612-Felipe/
  apps/web/          # Vite 8 + React 19 + TypeScript (strict)
  docs/              # Documentação de produto e relatórios
  context.md
  .rules
  package.json       # workspace npm
  firebase.json      # Hosting → apps/web/dist
  .firebaserc        # projeto felipe-8c2b2
  .env / .env.example # raiz (VITE_*); .env no .gitignore
```

### 4.2 Aplicação `apps/web`

**Stack:** Vite, React, React Router 7, Firebase SDK 13.

**Firebase (cliente):**

- Leitura de variáveis na raiz do repo (`envDir` no Vite)
- Módulos `src/lib/firebase/env.ts` e `client.ts` (Auth, Firestore, Storage; suporte opcional a emuladores)
- Se faltar config obrigatória: tela [MissingEnvPage] em vez de app quebrado

**Rotas e layouts (placeholders alinhados ao design system):**

| Prefixo | Perfil | Conteúdo atual |
|---------|--------|----------------|
| `/` | Hóspede | Home com hero de busca (campos desabilitados) |
| `/busca`, `/conta/reservas` | Hóspede | Páginas placeholder |
| `/entrar` | Auth | Formulário PT-BR; `signInWithEmailAndPassword` |
| `/admin/*` | Admin | Sidebar: dashboard, imóveis, reservas, financeiro |
| `/owner/*` | Proprietário | Sidebar: resumo, imóveis, reservas, financeiro |
| `/ops/*` | Operação | Layout mobile-first; hoje / concluídas |

**Preparado mas não ativo:**

- `RoleGuard` e tipos `admin` | `owner` | `guest` | `ops` — sem persistência de papéis nem proteção real de rotas ainda
- Nenhum CRUD Firestore, calendário, pagamento ou operação

**Estilo:** CSS global em `index.css` seguindo princípios da fase 1 do design system (system font, espaçamento 4px, layouts guest/admin/ops).

### 4.3 Build e qualidade

- `npm run build` na raiz/workspace concluído com sucesso
- Aviso de chunk grande (~554 kB no bundle Firebase/App) — aceitável para scaffold; code-split sugerido depois

### 4.4 Scripts npm (raiz)

| Script | Ação |
|--------|------|
| `npm run dev` | Servidor de desenvolvimento (apps/web) |
| `npm run build` | Build de produção |
| `npm run deploy:hosting` | Build + `firebase deploy --only hosting` |

---

## 5. Infraestrutura Firebase

- **Hosting** configurado com SPA fallback (`**` → `index.html`)
- **Deploy realizado** no dia para o projeto `felipe-8c2b2`
- Variáveis de ambiente: template `.env.example`; valores reais em `.env` local (não versionado)

**Console:** https://console.firebase.google.com/project/felipe-8c2b2/overview

---

## 6. O que não foi implementado (próxima fase)

Ordem sugerida no [context.md](../context.md):

1. Papéis reais (custom claims ou documento `users/{uid}` no Firestore) + `RoleGuard` nas rotas
2. Sprint 2 — cadastro e listagem de imóveis (`Property`)
3. Sprint 3 — disponibilidade, reserva e bloqueio de calendário
4. Sprint 4 — ledger financeiro + adapter de pagamento (mock)
5. Sprints 5–7 — check-in/out, inventário, ocorrências, camareira, dashboard admin com dados reais

Regras de negócio ainda em aberto com o cliente (split %, momento do repasse, aprovação de reserva, etc.) — não foram codificadas como definitivas.

---

## 7. Como continuar (dev)

```bash
npm install
# .env na raiz preenchido
npm run dev
```

Documentação de entrada: [README.md](../README.md) e [context.md](../context.md).

---

*Relatório gerado ao final da sessão de estruturação e scaffold — 4/12/2026.*