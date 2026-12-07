# Design system — guia para agentes (sem abrir o Figma)

**Fonte canônica no repo:** [design-system.md](design-system.md) · **Assets:** [brand/](brand/README.md) · **Tokens código:** `apps/web/src/styles/tokens.css`, `apps/mobile/tailwind.config.js`

**Figma (referência visual / cliente):** [Matsu — Design System v1](https://www.figma.com/design/3GqXNYU7iEWRrKlXhlqAlV)  
Páginas: Cover · Logo · Foundations / Color · Type · Spacing · Components

---

## Status (importante)

| Fase | Status |
|------|--------|
| v1 atual | **Proposta** enviada / em validação com o cliente |
| Tokens e componentes | Podem **mudar** após aprovação (cores CTA, tipografia, radius, etc.) |

**Regra para agentes:**

1. Implementar UI usando **tokens do repo** (`design-system.md` + CSS/Tailwind), **não** hex inventados.
2. Se o cliente aprovar mudanças → atualizar **nesta ordem:** `design-system.md` → `design-system-agentes.md` (se necessário) → `tokens.css` / `tailwind.config.js` → Figma.
3. **Não** exigir o Figma aberto para desenvolver. Abrir Figma só se o usuário pedir paridade 1:1 ou export de asset.
4. Logo: usar arquivos em `docs/brand/` (ou cópia em `apps/web/public/`). Não redesenhar.

---

## Snapshot rápido de tokens (v1)

### Marca

| Token | Hex |
|-------|-----|
| `brand/ink` | `#1A1A1B` |
| `brand/sun` | `#D61C22` |
| `brand/tagline` | `#B85C63` |

### UI semântica

| Token | Hex | Uso |
|-------|-----|-----|
| `surface/default` | `#F8FAFC` | Fundo app |
| `surface/raised` | `#FFFFFF` | Cards |
| `text/primary` | `#1A1A1B` | Corpo |
| `text/secondary` | `#475569` | Meta |
| `action/primary` | `#D61C22` | CTA principal |
| `action/secondary` | `#0D9488` | Ops / secundário |
| `feedback/success` | bg `#F0FDFA` · fg `#0F766E` | |
| `feedback/warning` | bg `#FFFBEB` · fg `#B45309` | |
| `feedback/error` | bg `#FEF2F2` · fg `#B0181D` | |
| `feedback/info` | bg `#EFF6FF` · fg `#1D4ED8` | |

### Tipo (produto)

- Display/marca: **Cormorant Garamond** (serif) — hero / institucional  
- UI: **Source Sans 3** (sans) — formulários, painéis  
- No Figma: Inter como substituto visual — **não** usar Inter como fonte oficial no código.

### Espaço / radius

- Grid **4px** → `space/1`…`space/16`  
- Radius: sm 4 · md 8 · lg 12 · xl 16  
- Botão guest/ops altura **44px**; admin denso **36px**

### Tom por superfície

| Superfície | Tom UI |
|------------|--------|
| App mobile (guest/ops) | Acolhedor, onboarding explicativo, CTAs grandes |
| Painel web gerencial | Sóbrio, denso, confiança institucional, pouco marketing |

Detalhe completo: [design-system.md](design-system.md). Spec de fundação auth: [specs/2026-12-07-fundacao-auth.md](specs/2026-12-07-fundacao-auth.md).
