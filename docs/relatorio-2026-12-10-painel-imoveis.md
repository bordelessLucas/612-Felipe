# Relatório de entrega — 10 de dezembro de 2026

**Projeto:** 612-Felipe · **Marca:** Matsu  
**Escopo do dia:** painel gerencial web + **CRUD de Imóveis** + **CRUD de Proprietários** + rules Firestore em produção + hosting atualizado.

**Commits relevantes (`main`):** `2b59a23` (imóveis) · `c9c71da` (proprietários + rules/fix)

---

## 1. Resumo executivo

O painel web saiu do placeholder e ganhou **shell desktop** (sidebar) com dois módulos operacionais:

1. **Imóveis** — cadastro, listagem, detalhe, edição, exclusão, arquivamento e fluxo de aprovação (curadoria).
2. **Proprietários** — cadastro com conta Auth, listagem, detalhe, edição e desativar/reativar acesso; vínculo opcional ao criar imóvel.

| Área | Resultado |
|------|-----------|
| Painel | Sidebar + visão geral + rotas por módulo |
| Imóveis | CRUD completo + filtros + aprovação |
| Proprietários | CRUD completo (admin) + Auth secundário no create |
| Shared | `PropertyStatus` / `PropertyType` |
| Segurança | Rules `properties` + `users` (admin gerencia owners) **publicadas** |
| Ops | Master admin UID `MqaCogv6pCVvn1RLvx5tJltsRU02`; favicon Matsu |
| Deploy | Hosting + Firestore rules no Firebase **OK** |

### URLs para o cliente

| Ambiente | URL |
|----------|-----|
| **Produção (oficial)** | https://felipe-8c2b2.web.app/painel/entrar |
| Imóveis | https://felipe-8c2b2.web.app/painel/app/imoveis |
| Proprietários | https://felipe-8c2b2.web.app/painel/app/proprietarios |
| Demo Vercel (espelho) | https://dist-pi-nine-45.vercel.app/painel/entrar |
| Local (Vite — atenção à porta) | http://localhost:5174/painel/entrar |

> **Atenção:** `localhost:5173` pode ser outro projeto na máquina. O Matsu desta sessão está em **5174** (ou a porta que o `npm run dev` imprimir).

---

## 2. O que o cliente pode ver hoje

### 2.1 Shell do painel (`/painel/app/*`)

- Sidebar: Visão geral, Imóveis, Proprietários, Reservas, Operação, Financeiro, Usuários
- Acesso: `admin` / `owner` (`RequirePanelAccess`); owner inativo (`active: false`) perde o papel
- **Com domínio:** Imóveis + Proprietários  
- **Ainda stub (“em breve”):** Reservas, Operação, Financeiro, Usuários

### 2.2 Módulo Imóveis — CRUD

| Operação | Rota / UI | Quem |
|----------|-----------|------|
| **Create** | `/painel/app/imoveis/novo` | Admin e owner |
| **Read (lista)** | `/painel/app/imoveis` + filtros de status (+ `?ownerId=`) | Admin: todos · Owner: os seus |
| **Read (detalhe)** | `/painel/app/imoveis/:id` | Conforme rules |
| **Update** | `/painel/app/imoveis/:id/editar` | Admin sempre · Owner em `draft` / `pending_review` |
| **Delete** | Lista e detalhe (confirmação) | **Só admin** |
| **Arquivar** | Detalhe | Só admin |

Campos: título, descrição, tipo, capacidade, diária (R$), cidade, bairro, H&S, URL de foto, comodidades, regras, nota Matsu.  
Admin no create pode **escolher o proprietário** (select) e o modo de publicação.

### 2.3 Fluxo de curadoria (aprovação)

| Ação | Efeito no status |
|------|------------------|
| Owner envia | `draft` → `pending_review` |
| Admin aprova | → `published` |
| Admin rejeita | → `draft` + motivo opcional |
| Admin suspende | `published` → `suspended` |
| Admin arquiva | → `archived` |
| Admin publica no create | pode criar já `published` |

Filtros: Todos · Aguardando · Publicados · Rascunhos · Suspensos · Arquivados.

### 2.4 Módulo Proprietários — CRUD (admin)

| Operação | Rota / UI | Notas |
|----------|-----------|--------|
| **Create** | `/painel/app/proprietarios/novo` | Cria Auth (app secundário) + doc `users/{uid}` com `role: owner` + senha temporária |
| **Read (lista)** | `/painel/app/proprietarios` | Nome, e-mail, telefone, qtd. imóveis, ativo/inativo |
| **Read (detalhe)** | `/painel/app/proprietarios/:id` | Atalhos: cadastrar imóvel / ver imóveis / desativar |
| **Update** | `/painel/app/proprietarios/:id/editar` | Nome, telefone, notas, flag ativo (e-mail fixo nesta tela) |
| **Desativar** | Lista e detalhe | Soft: `active: false` (não apaga Auth) |

---

## 3. Arquitetura técnica

```
apps/web/src/
  components/layouts/PanelLayout.tsx
  features/auth/RequirePanelAccess.tsx · AuthProvider.tsx
  features/properties/                 # CRUD imóveis
  features/owners/                     # CRUD proprietários
  lib/firebase/errors.ts               # mensagens permission-denied etc.
  pages/painel/
    properties/  PropertiesList · Create · Detail · Edit
    owners/      OwnersList · Create · Detail · Edit
    ModuleStubPages.tsx                # reservas / ops / financeiro / users

packages/shared/src/property/
firebase/firestore.rules               # users + properties (publicado)
```

- Dinheiro em **centavos**; UI em R$
- IDs em inglês; UI **PT-BR**
- Foto v1 = URL opcional

---

## 4. Segurança (Firestore) — publicada em produção

### `properties`

| Operação | Admin | Owner ativo |
|----------|-------|-------------|
| Ler | Todos | Só `ownerId == uid` (+ `published` para signed-in) |
| Criar | Qualquer status válido | `draft` / `pending_review`, `ownerId` = self |
| Atualizar | Sim | Status estável em draft/pending (ou draft→pending) |
| Delete | Sim | Não |

### `users` (owners)

| Operação | Admin | Self |
|----------|-------|------|
| Ler | Sim | Próprio doc |
| Criar | `owner` / outros papéis válidos | Só self como `guest` |
| Atualizar | Sim (inclui `active`, perfil) | Sem mudar `role` |
| Delete | Não | Não |

Master admin UID (bootstrap nas rules + shared): `MqaCogv6pCVvn1RLvx5tJltsRU02`.

### Incidente corrigido no mesmo dia

As rules novas de `properties` **não estavam no Firebase** (CLI sem permissão → 403). Em produção, listar/criar imóvel falhava com **permission-denied** — UI “quebrada”.  
**Correção:** publish das rules + hosting via conta `gcloud` com acesso a `felipe-8c2b2`. Erros do client agora explicam permission-denied quando ocorrer de novo.

---

## 5. Decisões alinhadas

- **D01** catálogo curado — só `published` no app (mobile ainda mock até adapter)
- **E03** owner não auto-publica
- Admin **só na web**
- Favicon / marca = logo Matsu

---

## 6. Fora deste escopo (próximos)

- Upload de fotos (Storage)
- Adapter catálogo mobile → Firestore
- CRUDs: reservas, operação, financeiro, usuários genéricos
- Reset de senha do owner pela UI / e-mail de convite
- Split Mercado Pago / comissão na reserva

---

## 7. Roteiro de demo (cliente)

1. Abrir https://felipe-8c2b2.web.app/painel/entrar  
2. Login **admin** master  
3. **Proprietários** → Cadastrar (nome, e-mail, senha temporária) → Abrir detalhe  
4. No detalhe → **Cadastrar imóvel para este owner** (ou Imóveis → Novo e escolher o owner)  
5. Publicar / listar / **Editar** / aprovar se estiver aguardando  
6. Mostrar **Arquivar** / **Excluir** (admin) e **Desativar** proprietário  
7. (Opcional) Entrar como o owner criado e mostrar envio para aprovação sem publicar

**Local:** `npm run dev` na raiz → usar a porta impressa (ex. **5174**) → `/painel/entrar`.

---

## 8. Deploy e verificação

| Item | Status / URL |
|------|----------------|
| Rules Firestore | **Publicadas** em `felipe-8c2b2` |
| Hosting | **Atualizado** → https://felipe-8c2b2.web.app |
| GitHub `main` | Inclui imóveis + proprietários + rules |
| Espelho Vercel | https://dist-pi-nine-45.vercel.app |
| Spec imóveis | [specs/2026-12-10-painel-admin-imoveis.md](specs/2026-12-10-painel-admin-imoveis.md) |

Comandos (conta com permissão no projeto):

```bash
npm run deploy:firestore
npm run deploy:hosting
```

---

## 9. Checklist de aceite

### Painel / Imóveis

- [ ] Login admin acessa o painel com sidebar  
- [ ] Cadastrar imóvel e aparecer na lista  
- [ ] Editar dados e persistir no detalhe  
- [ ] Aprovar `pending_review` → `published`  
- [ ] Rejeitar com motivo (volta a rascunho)  
- [ ] Excluir (admin) remove o documento  
- [ ] Owner não vê imóveis de outros e não publica sozinho  
- [ ] Favicon Matsu no browser  

### Proprietários

- [ ] Admin cadastra proprietário e consegue logar com a senha temporária  
- [ ] Lista mostra nome / e-mail / status  
- [ ] Editar nome/telefone/notas persiste  
- [ ] Desativar impede acesso ao painel como owner  
- [ ] Imóvel criado com owner vinculado aparece no filtro/`ownerId`  

---

## 10. Histórico da sessão (ops)

| Problema | Solução |
|----------|---------|
| Demo em `localhost:5173` sem CRUD Matsu | Porta 5173 = outro app (EX-LOG); Matsu em **5174** / prod Firebase |
| Imóveis “quebrado” (permission-denied) | Rules de `properties` não estavam em produção → publicadas |
| CRUD Proprietários faltando | Implementado + deploy hosting |
| Firebase CLI `borderlessrerond@…` sem acesso | Deploy via ADC/`gcloud` da conta com projeto `felipe-8c2b2` |
