# Spec — Painel gerencial: estrutura + imóveis (cadastro / aprovação)

**Status:** implementado (shell + imóveis v1)  
**App:** `apps/web` (`/painel/app/*`)  
**Data:** 2026-12-10  
**Alinha:** D01 curado · E03 aprovação admin · A01–A03 · O02–O03 · [fluxos-estados-telas.md](../fluxos-estados-telas.md)

---

## 1. Objetivo

Montar a **estrutura do dashboard gerencial** (shell + navegação por módulos) para crescer com o mobile, e entregar o primeiro módulo concreto:

1. Admin (e owner) **cadastram imóveis**  
2. Admin **aprova / rejeita** solicitações `pending_review` → `published` (entra no catálogo do app quando o mobile ler Firestore)

Foco desta entrega: **esqueleto do painel** + CRUD mínimo de imóveis. Demais módulos = shells com “em breve”.

---

## 2. Princípios de estrutura

| Princípio | Como |
|-----------|------|
| Desktop-first, sóbrio | Sidebar + área de conteúdo (não marketing) |
| Módulos plugáveis | Cada item do menu = rota sob `/painel/app/*` + pasta `features/*` |
| Papéis | `admin` vê tudo; `owner` vê visão geral + **seus** imóveis (+ stubs) |
| Domínio no shared | `PropertyStatus` / `PropertyType` em `@matsu/shared` |
| Mobile adapta depois | Shape do doc `properties` compatível com `CatalogProperty` |

### Rotas

| Rota | Módulo | Escopo v1 |
|------|--------|-----------|
| `/painel/app` | redirect → `visao-geral` | |
| `/painel/app/visao-geral` | Dashboard | KPIs placeholder + atalhos |
| `/painel/app/imoveis` | Imóveis | Lista + filtros status |
| `/painel/app/imoveis/novo` | Imóveis | Formulário cadastro |
| `/painel/app/imoveis/:id` | Imóveis | Detalhe + aprovar/rejeitar/publicar |
| `/painel/app/proprietarios` | Shell | Em breve |
| `/painel/app/reservas` | Shell | Em breve |
| `/painel/app/operacao` | Shell | Em breve (turnover) |
| `/painel/app/financeiro` | Shell | Em breve |
| `/painel/app/usuarios` | Shell | Admin only · em breve |

---

## 3. Modelo `properties/{id}`

```ts
{
  title: string
  description: string
  propertyType: PropertyType
  hsEligible: boolean
  city: string
  neighborhood?: string | null
  nightlyPriceCents: number
  currency: 'BRL'
  capacity: number
  photos: { url: string; alt?: string }[]  // v1: URL opcional, sem upload Storage
  amenities: string[]
  houseRules: string
  hostNote?: string | null
  status: PropertyStatus
  ownerId: string | null
  createdBy: string
  createdAt, updatedAt
  reviewedAt?: string | null
  reviewedBy?: string | null
  rejectionReason?: string | null
}
```

### Transições de status

| De | Para | Quem |
|----|------|------|
| (create) | `draft` | admin / owner |
| (create) | `pending_review` | owner (solicitar entrada no app) |
| (create) | `published` | admin (cadastro direto curado) |
| `draft` / `pending_review` | `pending_review` | owner (enviar) |
| `pending_review` | `published` | **admin** aprova |
| `pending_review` | `draft` | **admin** rejeita (+ motivo opcional) |
| `published` | `suspended` | admin |

---

## 4. Fora de escopo desta entrega

Upload Storage, calendário, preços sazonais, reservas, split MP, dashboard KPIs reais, RBAC fino em todos os módulos, sync automático mobile (mobile continua mock até adapter Firestore).

---

## 5. Aceite

- [x] Layout painel com sidebar e rotas aninhadas  
- [x] Shells dos módulos sem reintroduzir scaffolds `/admin` vazios  
- [x] Admin/owner criam imóvel  
- [x] Admin lista pendentes e aprova/rejeita  
- [x] `published` persistido no Firestore  
- [x] Rules: guest não publica; owner não auto-publica  

**Deploy:** `npm run deploy:firestore` (rules). Hosting: `npm run deploy:hosting` após build.
