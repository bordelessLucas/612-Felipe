# Matsu — Design system (fase 1: padrões)

Somente padrões já adotados para o início do projeto. **Fora deste arquivo por enquanto:** biblioteca de componentes, tokens de cor de marca, logos e guia de uso de identidade visual.

Quando houver marca final, adicionar seções: `## Tokens de cor`, `## Logos`, `## Componentes`.

---

## Princípios de produto (UI)

1. **Clareza operacional** — Admin e ops precisam ver status e próximas ações sem ruído.
2. **Confiança no marketplace** — Hóspede: fotos, preço e datas legíveis; poucos passos até reservar.
3. **Consistência entre painéis** — Mesma escala tipográfica e de espaçamento; layouts diferentes por perfil.
4. **Mobile onde importa** — `ops` e partes do check-in pensados para tela pequena e uma mão.

---

## Tipografia (provisória)

Até fonte de marca: **system UI stack** (performance e zero dependência).

```css
font-family: system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
```

### Escala (rem, base 16px)

| Token | Tamanho | Uso |
|-------|---------|-----|
| `text-xs` | 0.75rem / 12px | Metadados, badges, hints |
| `text-sm` | 0.875rem / 14px | Labels, células de tabela, secondary |
| `text-base` | 1rem / 16px | Corpo, formulários |
| `text-lg` | 1.125rem / 18px | Subtítulos de seção |
| `text-xl` | 1.25rem / 20px | Títulos de card |
| `text-2xl` | 1.5rem / 24px | Título de página (painéis) |
| `text-3xl` | 1.875rem / 30px | Hero marketplace (h1 público) |

### Peso

- Corpo: `400`
- Ênfase / labels importantes: `500`
- Títulos: `600` (evitar `700` em blocos longos)

### Line-height

- Títulos: `1.25`
- Corpo e formulários: `1.5`
- Texto longo (regras do imóvel): `1.6`

---

## Espaçamento

Grid de **4px**. Usar múltiplos de 4.

| Token | Valor | Uso típico |
|-------|-------|------------|
| `space-1` | 4px | Gap ícone–texto |
| `space-2` | 8px | Padding interno compacto |
| `space-3` | 12px | Entre campos relacionados |
| `space-4` | 16px | Padding de card, gap de form |
| `space-6` | 24px | Entre seções dentro de página |
| `space-8` | 32px | Margem entre blocos principais |
| `space-12` | 48px | Separação de regiões (hero / conteúdo) |

**Container de conteúdo (painéis):** padding horizontal `space-4` (mobile) → `space-6` (≥ md).

**Radius (provisório):** `6px` inputs e botões; `8px` cards; `12px` modais e imagens de destaque no catálogo.

---

## Breakpoints

| Nome | Largura mínima | Uso |
|------|----------------|-----|
| `sm` | 640px | Formulários confortáveis |
| `md` | 768px | Sidebar colapsável |
| `lg` | 1024px | Painéis admin/owner com sidebar fixa |
| `xl` | 1280px | Tabelas largas, dashboard |

Mobile-first no CSS; exceção conceitual: layouts admin podem ser desenhados em `lg` e degradar para drawer abaixo de `md`.

---

## Layout por perfil

### Marketplace / hóspede (público + conta)

```
┌─────────────────────────────────────┐
│  Header: logo · busca · datas · user │
├─────────────────────────────────────┤
│  Conteúdo (lista ou detalhe imóvel)   │
│  max-width ~ 1280px, centrado        │
└─────────────────────────────────────┘
```

- Busca e seleção de datas **sempre visíveis** no topo em listagem.
- Detalhe do imóvel: galeria → fatos (quartos, regras) → calendário/preço → CTA reservar.
- Área logada do hóspede: mesma shell, navegação simples (Reservas, Perfil).

### Administrador Matsu (`admin`)

```
┌──────────┬──────────────────────────┐
│ Sidebar  │  Topbar (título + ações)  │
│ nav      ├──────────────────────────┤
│          │  Conteúdo (tabelas, KPIs) │
│          │  fluid até xl, depois max   │
└──────────┴──────────────────────────┘
```

- Sidebar: Imóveis, Reservas, Financeiro, Operação (check-in/out hoje), Camareiras, Ocorrências, Usuários.
- Dashboard: cards de KPI + fila do dia (check-ins, check-outs, limpezas).
- Tabelas com filtros e status em badge (cor semântica virá com tokens de cor).

### Proprietário (`owner`)

Mesmo padrão **sidebar + conteúdo** que admin, com menos itens:

- Meus imóveis, Calendário, Reservas, Financeiro (extrato/repasses), Solicitar limpeza.

Proprietário não vê dados de outros donos nem operação global.

### Equipe operacional (`ops`)

```
┌─────────────────────────────────────┐
│  App bar: título · sync status       │
├─────────────────────────────────────┤
│  Lista de tarefas (cards empilhados) │
│  ou checklist / câmera               │
├─────────────────────────────────────┤
│  Nav inferior: Hoje · Concluídas     │
└─────────────────────────────────────┘
```

- Uma tarefa principal por tela quando possível.
- Ações grandes (registrar foto, concluir limpeza) na zona inferior do polegar.
- Offline: fora de escopo v1; UI não prometer sync offline ainda.

---

## Padrões de interface (sem componente nomeado)

### Densidade

| Superfície | Densidade |
|------------|-----------|
| Admin / financeiro | Confortável–compacta (tabelas `text-sm`) |
| Marketplace | Respirada (mais `space-6`–`space-8`) |
| Ops | Grande toque, poucos itens por tela |

### Formulários

- Label acima do campo (`text-sm`, peso 500).
- Erro abaixo do campo (`text-sm`), uma mensagem por campo.
- Grupos lógicos separados por `space-6`.

### Status e feedback

- Estados de reserva/serviço: texto + indicador visual (cor semântica quando tokens existirem).
- Ações destrutivas (cancelar reserva): confirmação em duas etapas.
- Loading: preferir skeleton em listas; spinner em botão em ações pontuais.

### Mídia

- Catálogo: proporção 4:3 ou 3:2 consistente em cards.
- Inspeção (ops): captura câmera; miniaturas em grade com `space-2`.

### Acessibilidade (mínimo v1)

- Contraste WCAG AA quando cores forem definidas.
- Foco visível em controles interativos.
- Ícones com `aria-label` ou texto adjacente.

---

## Semântica de cor (placeholder)

Até tokens de marca, usar apenas **significado**, não hex fixo no código espalhado:

| Papel | Uso |
|-------|-----|
| `primary` | CTA principal (reservar, salvar) |
| `neutral` | Bordas, fundos, texto secundário |
| `success` | Confirmado, pago, concluído |
| `warning` | Pendente, aguardando aprovação |
| `danger` | Cancelado, erro, ocorrência grave |

Implementação: quando existir `packages/ui` ou tema, centralizar aqui os valores hex/hsl.

---

## Roadmap do design system

| Fase | Conteúdo |
|------|----------|
| **1 (atual)** | Tipografia, espaçamento, breakpoints, layouts por perfil |
| 2 | Tokens de cor, tema claro (e escuro se necessário) |
| 3 | Logos, favicon, tom de voz em microcopy |
| 4 | Componentes documentados (Button, Input, Table, Calendar, etc.) |

Alterações na fase 1 devem manter compatibilidade com os layouts acima.