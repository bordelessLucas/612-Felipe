# Matsu — Design system v1 (proposta ao cliente)

**Marca:** Matsu · **Sindicatura Profissional** (tagline institucional).  
**Assets:** [docs/brand/](brand/README.md) · **Figma:** [Matsu — Design System v1](https://www.figma.com/design/3GqXNYU7iEWRrKlXhlqAlV)  
**Agentes (sem Figma):** [design-system-agentes.md](design-system-agentes.md) — **status: proposta; pode mudar após aprovação do cliente.**

Estética: **zen / sumi-e** (enso, pinheiro, sol vermelho) + produto digital operacional (short stay, concierge, admin).

---

## 1. Princípios

1. **Clareza operacional** — Admin e ops veem status e próxima ação sem ruído.
2. **Confiança no marketplace** — Fotos, preço e datas legíveis; poucos passos até reservar.
3. **Elegância contida** — Serif só em marca/títulos hero; interface usa sans legível.
4. **Mobile onde importa** — Ops e guest nativo: toque grande, contraste alto.
5. **Um sistema, dois shells** — Mesmos tokens no **web** (CSS) e **mobile** (NativeWind/Tailwind).

---

## 2. Logo

| Variante | Arquivo | Quando usar |
|----------|---------|-------------|
| Fundo branco | `brand/logo-matsu-white-bg.png` | Papel timbrado, PDF, e-mails, fundos `#FFFFFF` / `surface/default` |
| Transparente | `brand/logo-matsu-transparent.png` | Header web/app, sobre `surface/subtle` |
| Original (referência) | `brand/logo-matsu-original.jpg` | Arquivo mestre recebido |

**Cores fixas na marca (não tokenizar para UI genérica):**

| Elemento | Token marca | Hex |
|----------|-------------|-----|
| Enso + pinheiro + wordmark MATSU | `brand/ink` | `#1A1A1B` |
| Sol (hinomaru) | `brand/sun` | `#D61C22` |
| Tagline “Sindicatura Profissional” | `brand/tagline` | `#B85C63` |

**Proibido:** distorcer proporção, mudar vermelho do sol, aplicar gradiente no enso, usar logo sobre fotos sem scrim.

**Favicon / app icon (futuro):** recorte só do emblema circular (sem tagline), mín. 32×32.

---

## 3. Paleta — primitivas

Escala neutra fria (harmonia com tinta sumi-e). Vermelho de produto deriva do sol, escurecido para texto em fundo claro.

### Neutros (slate-ink)

| Token | Hex | Uso |
|-------|-----|-----|
| `ink/950` | `#0B0F14` | Texto máximo contraste |
| `ink/900` | `#1A1A1B` | = brand ink, títulos |
| `ink/700` | `#334155` | Corpo secundário |
| `ink/500` | `#64748B` | Placeholder, hints |
| `ink/300` | `#CBD5E1` | Bordas fortes |
| `ink/200` | `#E2E8F0` | Bordas suaves |
| `ink/100` | `#F1F5F9` | Fundo alternado |
| `ink/50` | `#F8FAFC` | = surface default web |
| `white` | `#FFFFFF` | Cards, modais |

### Vermelho Matsu (derivado do sol)

| Token | Hex | Uso |
|-------|-----|-----|
| `matsu/red/600` | `#D61C22` | = brand sun, ícone marca |
| `matsu/red/700` | `#B0181D` | Hover CTA primário |
| `matsu/red/800` | `#8B1218` | Texto link em fundo claro |
| `matsu/red/50` | `#FEF2F2` | Fundo alerta leve |
| `matsu/red/100` | `#FEE2E2` | Badge erro suave |

### Teal operacional (concierge / confiança — contraste com vermelho)

| Token | Hex | Uso |
|-------|-----|-----|
| `matsu/teal/600` | `#0D9488` | CTA secundário, links ops |
| `matsu/teal/700` | `#0F766E` | Hover |
| `matsu/teal/50` | `#F0FDFA` | Fundo sucesso operacional |

---

## 4. Paleta — semântica (UI)

Usar **sempre** tokens semânticos no código; primitivas só em tema/base.

| Token | Light | Uso |
|-------|-------|-----|
| `surface/default` | `#F8FAFC` | Fundo app |
| `surface/raised` | `#FFFFFF` | Card, painel |
| `surface/subtle` | `#F1F5F9` | Zebra tabela, sidebar |
| `surface/inverse` | `#1A1A1B` | Footer, marketing strip |
| `text/primary` | `#1A1A1B` | Corpo principal |
| `text/secondary` | `#475569` | Metadados |
| `text/tertiary` | `#94A3B8` | Desabilitado |
| `text/on-inverse` | `#F8FAFC` | Sobre ink |
| `text/on-brand` | `#FFFFFF` | Sobre CTA vermelho |
| `border/default` | `#E2E8F0` | Inputs, cards |
| `border/strong` | `#CBD5E1` | Divisores admin |
| `action/primary` | `#D61C22` | Reservar, salvar crítico |
| `action/primary-hover` | `#B0181D` | |
| `action/secondary` | `#0D9488` | Ações ops, links |
| `action/secondary-hover` | `#0F766E` | |
| `action/disabled` | `#CBD5E1` | |

### Feedback (avisos, erros, sucesso)

| Token | Fundo | Borda | Ícone/texto | Uso |
|-------|-------|-------|-------------|-----|
| `feedback/success` | `#F0FDFA` | `#99F6E4` | `#0F766E` | Pago, limpeza concluída |
| `feedback/warning` | `#FFFBEB` | `#FDE68A` | `#B45309` | Pendente aprovação, checkout hoje |
| `feedback/error` | `#FEF2F2` | `#FECACA` | `#B0181D` | Erro pagamento, conflito calendário |
| `feedback/info` | `#EFF6FF` | `#BFDBFE` | `#1D4ED8` | Dicas, onboarding |

**Alertas (blocos):** padding `space-4`; ícone 20px à esquerda; título `text-sm` peso 600; corpo `text-sm` peso 400. Não usar só cor — incluir título (“Pagamento pendente”).

### Status de reserva / operação (badges)

| Status | Fundo | Texto |
|--------|-------|-------|
| `draft` | `ink/100` | `ink/700` |
| `pending_payment` | `#FFFBEB` | `#B45309` |
| `confirmed` | `#F0FDFA` | `#0F766E` |
| `in_stay` | `#EFF6FF` | `#1D4ED8` |
| `checkout_today` | `#FEE2E2` | `#B0181D` |
| `cleaning` | `#F0FDFA` | `#0D9488` |
| `cancelled` | `ink/100` | `ink/500` |

---

## 5. Tipografia

### Famílias

| Papel | Família | Fallback | Onde |
|-------|---------|----------|------|
| **Display / marca** | [Cormorant Garamond](https://fonts.google.com/specimen/Cormorant+Garamond) | Georgia, serif | Logo wordmark digital, hero marketing, títulos institucionais |
| **UI / corpo** | [Source Sans 3](https://fonts.google.com/specimen/Source+Sans+3) | system-ui, sans-serif | Apps web + mobile, formulários, tabelas |

Web: carregar via Google Fonts ou self-host. Mobile: `expo-font` + `CormorantGaramond_*`, `SourceSans3_*`.

### Escala tipográfica (base 16px)

| Token | Size | Line | Weight | Uso |
|-------|------|------|--------|-----|
| `type/display-lg` | 36px / 2.25rem | 1.2 | 600 serif | Hero marketplace |
| `type/display` | 30px / 1.875rem | 1.25 | 600 serif | H1 página pública |
| `type/h1` | 24px / 1.5rem | 1.3 | 600 sans | Título painel |
| `type/h2` | 20px / 1.25rem | 1.35 | 600 sans | Título seção / card |
| `type/h3` | 18px / 1.125rem | 1.4 | 600 sans | Subseção |
| `type/body-lg` | 16px / 1rem | 1.5 | 400 sans | Corpo confortável guest |
| `type/body` | 14px / 0.875rem | 1.5 | 400 sans | Default admin tabelas |
| `type/caption` | 12px / 0.75rem | 1.45 | 500 sans | Badge, meta, hints |
| `type/overline` | 11px / 0.6875rem | 1.4 | 600 sans | Labels coluna (uppercase +0.04em) |

**Tagline institucional:** `type/caption`, cor `brand/tagline`, sans, tracking normal.

---

## 6. Espaçamento e layout

Grid **4px**. Tokens:

| Token | px | rem |
|-------|-----|-----|
| `space/0` | 0 | 0 |
| `space/1` | 4 | 0.25 |
| `space/2` | 8 | 0.5 |
| `space/3` | 12 | 0.75 |
| `space/4` | 16 | 1 |
| `space/5` | 20 | 1.25 |
| `space/6` | 24 | 1.5 |
| `space/8` | 32 | 2 |
| `space/10` | 40 | 2.5 |
| `space/12` | 48 | 3 |
| `space/16` | 64 | 4 |

**Radius:**

| Token | px | Uso |
|-------|-----|-----|
| `radius/sm` | 4 | Badge |
| `radius/md` | 8 | Input, botão |
| `radius/lg` | 12 | Card, modal |
| `radius/xl` | 16 | Hero image |
| `radius/full` | 9999 | Pill, avatar |

**Sombra:**

| Token | Valor |
|-------|--------|
| `shadow/sm` | `0 1px 2px rgba(26,26,27,0.06)` |
| `shadow/md` | `0 4px 12px rgba(26,26,27,0.08)` |
| `shadow/lg` | `0 12px 32px rgba(26,26,27,0.12)` |

**Breakpoints (web):** `sm` 640 · `md` 768 · `lg` 1024 · `xl` 1280 · `2xl` 1440.

---

## 7. Componentes (especificação v1)

### Botão

| Variante | Fundo | Texto | Borda |
|----------|-------|-------|-------|
| Primary | `action/primary` | `text/on-brand` | none |
| Secondary | transparent | `action/secondary` | 1px `action/secondary` |
| Ghost | transparent | `text/primary` | none |
| Danger | `matsu/red-800` | white | none |

Altura: **44px** guest/ops (toque); **36px** admin denso. Padding horizontal `space/4`–`space/6`. Radius `radius/md`.

### Input

Altura 44px (guest) / 40px (admin). Borda `border/default`; foco: anel 2px `matsu/teal-600` + borda `ink/300`. Erro: borda `feedback/error` texto.

### Card

`surface/raised`, `radius/lg`, `shadow/sm`, padding `space/4`–`space/6`.

### Tabela (admin)

Header `type/overline` em `text/secondary`. Linha zebra `surface/subtle`. Célula `type/body`.

### Navegação

- **Admin/owner:** sidebar `surface/raised`, item ativo barra 3px `action/primary`.
- **Ops mobile:** bottom nav altura 56px + safe area.
- **Guest:** header sticky, busca + datas no topo.

---

## 8. Layout por perfil

(Mantido da fase 1 — ver seções em [arquitetura](../context.md).)

- **Marketplace:** header com logo transparente, max-width 1280px.
- **Admin:** sidebar + KPI + fila turnover.
- **Ops:** cards empilhados, CTA inferior.

---

## 9. Implementação no código

| Plataforma | Arquivo tokens |
|------------|----------------|
| Web | `apps/web/src/styles/tokens.css` (import em `index.css`) |
| Mobile | `apps/mobile/tailwind.config.js` → `theme.extend.colors` |

**Decisão:** fase 1 usava teal provisório `matsu-accent`; alinhar CTA primário ao **vermelho** `action/primary` em migração gradual.

---

## 10. Acessibilidade

- Contraste texto normal ≥ **4.5:1** (AA); grande ≥ 3:1.
- `action/primary` sobre branco: usar texto branco **dentro** do botão; links vermelhos usar `matsu/red-800`.
- Foco visível 2px offset em todos os interativos.
- Não codificar estado só por cor (ícone + label).

---

## 11. Roadmap

| Fase | Conteúdo |
|------|----------|
| **v1 (esta proposta)** | Logo tratada, cores, tipo, espaço, feedback, badges status, Figma foundations |
| v2 | Biblioteca Figma componentizada (Button, Input, Table, Calendar) |
| v3 | Tema escuro `surface` inverse |
| v4 | `packages/ui` compartilhado web |

---

## 12. Envio ao cliente

Pacote sugerido: link Figma + este markdown + pasta `docs/brand/` (PNG/JPG). Pedir validação de: vermelho do sol, tagline, e CTA vermelho vs. teal operacional.