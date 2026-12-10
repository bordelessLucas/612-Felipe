# Relatório de entrega — 10 de dezembro de 2026

**Projeto:** 612-Felipe · **Marca:** Matsu  
**Escopo do dia:** estrutura do painel gerencial web + módulo Imóveis com CRUD completo (cadastro, listagem, detalhe, edição, exclusão, fluxo de aprovação).

---

## 1. Resumo executivo

O painel web deixou de ser só login/placeholder e passou a ter **shell gerencial desktop** (sidebar + módulos) e o primeiro domínio concreto: **Imóveis**. Admin e proprietário cadastram unidades; admin aprova, rejeita, publica, suspende, arquiva ou exclui. O documento Firestore `properties` já segue o shape do catálogo mobile (ainda mock no app guest até o adapter).

| Área | Resultado |
|------|-----------|
| Painel | Layout com sidebar, visão geral, rotas por módulo |
| Imóveis | CRUD completo + filtros por status + fluxo de aprovação |
| Shared | `PropertyStatus`, `PropertyType`, helpers de validação |
| Segurança | Rules Firestore para `properties` (RBAC admin/owner) |
| Ops | Master admin UID atualizado; favicon Matsu no Vite |
| Demo | Hosting Firebase + rules (ver §8) |

**Demo pública (desta entrega):** https://dist-pi-nine-45.vercel.app/painel/entrar  
**Imóveis (após login admin):** https://dist-pi-nine-45.vercel.app/painel/app/imoveis  
**Prod Firebase (alvo oficial):** https://felipe-8c2b2.web.app/painel/entrar — redeploy pendente de conta com permissão no projeto `felipe-8c2b2`  
**Local:** http://localhost:5174/painel/entrar

---

## 2. O que o cliente pode ver hoje

### 2.1 Shell do painel (`/painel/app/*`)

- Sidebar: Visão geral, Imóveis, Proprietários, Reservas, Operação, Financeiro, Usuários
- Acesso restrito a papéis de painel (`admin` / `owner`) via `RequirePanelAccess`
- Módulos ainda sem domínio = páginas “em breve” (stubs), prontos para plugar

### 2.2 Módulo Imóveis — CRUD

| Operação | Rota / UI | Quem |
|----------|-----------|------|
| **Create** | `/painel/app/imoveis/novo` | Admin e owner |
| **Read (lista)** | `/painel/app/imoveis` + filtros de status | Admin: todos · Owner: os seus |
| **Read (detalhe)** | `/painel/app/imoveis/:id` | Conforme rules |
| **Update** | `/painel/app/imoveis/:id/editar` | Admin sempre · Owner em `draft` / `pending_review` |
| **Delete** | Lista e detalhe (confirmação) | **Só admin** |
| **Arquivar** | Detalhe | Só admin |

Campos do formulário (create/edit compartilhados): título, descrição, tipo, capacidade, diária (R$), cidade, bairro, flag H&S, URL de foto, comodidades, regras, nota Matsu.

### 2.3 Fluxo de curadoria (D02 / aprovação)

| Ação | Efeito no status |
|------|------------------|
| Owner envia | `draft` → `pending_review` |
| Admin aprova | → `published` (elegível ao catálogo) |
| Admin rejeita | → `draft` + motivo opcional |
| Admin suspende | `published` → `suspended` |
| Admin arquiva | → `archived` |
| Admin publica direto no create | pode criar já `published` |

Filtros na lista: Todos · Aguardando · Publicados · Rascunhos · Suspensos · Arquivados.

---

## 3. Arquitetura técnica

```
apps/web/src/
  components/layouts/PanelLayout.tsx     # shell sidebar
  features/auth/RequirePanelAccess.tsx
  features/properties/
    api.ts                               # list/get/create/update/delete/approve/…
    PropertyFormFields.tsx               # form + validate + cents
    types.ts · labels.ts
  pages/painel/
    DashboardOverviewPage.tsx
    ModuleStubPages.tsx
    properties/
      PropertiesListPage.tsx
      PropertyCreatePage.tsx
      PropertyDetailPage.tsx
      PropertyEditPage.tsx

packages/shared/src/property/            # status + type de domínio
firebase/firestore.rules                 # match /properties/{id}
```

- Dinheiro em **centavos** (`nightlyPriceCents`); UI em R$
- Identificadores em inglês; labels de UI em **PT-BR**
- Foto v1 = URL opcional (upload Storage fica para depois)

---

## 4. Segurança (Firestore)

| Operação | Admin | Owner |
|----------|-------|-------|
| Ler lista/docs | Sim (todos) | Só `ownerId == uid` (+ published para signed-in) |
| Criar | Qualquer status válido | Só `draft` / `pending_review`, `ownerId` = self |
| Atualizar conteúdo | Sim | Só se status permanece `draft`/`pending_review` (ou draft→pending) |
| Delete | Sim | Não |

Master admin UID no shared/rules: `MqaCogv6pCVvn1RLvx5tJltsRU02` (além do(s) anterior(es) se mantidos).

---

## 5. Decisões alinhadas

- **D01** catálogo curado — só `published` entra no app (quando o mobile ler Firestore)
- **E03 / aprovação admin** — owner não publica sozinho
- **Admin só na web** — sem tela admin no Expo
- Favicon / marca no Vite = logo Matsu do cliente

---

## 6. Fora deste escopo (próximos)

- Upload de fotos no Storage
- Adapter do catálogo mobile → Firestore (hoje ainda mock Fase 2)
- CRUDs de reservas, proprietários, operação, financeiro, usuários
- Split Mercado Pago / comissão na reserva

---

## 7. Como demonstrar ao cliente (roteiro rápido)

1. Abrir https://felipe-8c2b2.web.app/painel/entrar  
2. Entrar com a conta **admin** master  
3. Ir em **Imóveis** → **Cadastrar imóvel** → salvar como “Publicar agora”  
4. Ver na lista (filtro Publicados) → **Abrir** → **Editar** → salvar  
5. (Opcional) Criar segundo imóvel como “aguardando revisão” e usar **Aprovar** / **Rejeitar**  
6. Mostrar **Arquivar** / **Excluir** (só admin)  
7. Logout e, se houver conta owner, mostrar cadastro + envio para aprovação (sem publicar)

**Local (dev):** na raiz do monorepo, `npm run dev` → Vite (porta 5173 ou a seguinte livre, ex. 5174) → `/painel/entrar`.

---

## 8. Deploy e verificação

| Passo | Comando / URL |
|-------|----------------|
| Build + Hosting | `npm run deploy:hosting` |
| Rules | `npm run deploy:firestore` |
| Prod (alvo) | https://felipe-8c2b2.web.app/painel/app/imoveis |
| Local atualizado | http://localhost:5174/painel/entrar |

**Status 10/12 (esta sessão):** código commitado e no GitHub (`main`). Build de produção OK.  
Demo pública no Vercel: https://dist-pi-nine-45.vercel.app (proteção SSO desligada).  
Deploy Firebase **pendente** — CLI logada como `borderlessrerond@gmail.com` sem acesso a `felipe-8c2b2` (403).  
Para atualizar o hosting oficial: `firebase login` com a conta dona → `npm run deploy:firestore` → `npm run deploy:hosting`.

Spec detalhada: [specs/2026-12-10-painel-admin-imoveis.md](specs/2026-12-10-painel-admin-imoveis.md)

---

## 9. Checklist de aceite sugerido

- [ ] Login admin acessa o painel com sidebar  
- [ ] Cadastrar imóvel e aparecer na lista  
- [ ] Editar dados e persistir no detalhe  
- [ ] Aprovar `pending_review` → `published`  
- [ ] Rejeitar com motivo (volta a rascunho)  
- [ ] Excluir (admin) remove o documento  
- [ ] Owner não vê imóveis de outros e não publica sozinho  
- [ ] Favicon Matsu no browser
