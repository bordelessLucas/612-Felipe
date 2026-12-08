# Relatório — Fase 2 mobile: catálogo + detalhe do imóvel

**Projeto:** 612-Felipe · **Marca:** Matsu  
**Data:** 8 de dezembro de 2026  
**App:** `apps/mobile` (hóspede)  
**Spec:** [specs/2026-12-08-mobile-onboarding-catalogo.md](specs/2026-12-08-mobile-onboarding-catalogo.md)  
**Pré-requisito:** [Fase 1 — onboarding](relatorio-2026-12-08-fase1-mobile-onboarding.md) (`profileComplete` gate)  
**Referência visual:** Airbnb (marketplace) + tokens Matsu (`matsu-*`)  
**Fontes de negócio:** [reuniao-2026-12-07.md](reuniao-2026-12-07.md) · [fluxos-estados-telas.md](fluxos-estados-telas.md) (G01–G03) · [regras-negocio.md](regras-negocio.md) (PROP-07 H&S)

---

## 1. Resumo executivo

A Fase 2 substitui o placeholder pós-login por uma **experiência de descoberta de imóveis**: home com lista de cards, detalhe estilo Airbnb e CTA de reserva em stub — com dados **mock** atrás de um adapter pronto para Firestore.

| Antes (Fase 1) | Depois (Fase 2) |
|----------------|-----------------|
| Home “perfil concluído / catálogo em breve” | Catálogo com 6 imóveis mock (SP) |
| Sem detalhe de propriedade | Detalhe com galeria, chips, reviews, regras, nota Matsu |
| Sem caminho para reservar | CTA **Reservar** → bottom sheet + tela stub |
| Sem camada de domínio de catálogo | `src/features/catalog/` + `CatalogRepository` |

**Gate herdado da Fase 1:** só entra no catálogo quem tem `profileComplete === true`.

**Estado no git (08/12):** Fase 1 em `cd51fcf`; Fase 2 neste commit dedicado (catálogo + detalhe + stub reservar).

---

## 2. Objetivo de produto

1. Mostrar o **marketplace guest** assim que o perfil está completo.  
2. Espelhar a narrativa da reunião: short stay em SP, metrô/faculdade, unidades **H&S**.  
3. UI próxima do Airbnb (galeria dominante, chips, reviews, barra sticky de preço).  
4. Não acoplar UI ao Firestore — mock agora, `properties` depois.  
5. Deixar explícito o próximo passo (datas + checkout MP) sem fingir que já existe.

**Fora desta fase:** busca por datas reais, filtros, mapa, favoritos, Mercado Pago, hold de calendário, minhas reservas, check-in/out, cadastro de imóvel (web/admin).

---

## 3. Fluxo implementado

```
[profileComplete = true]
  → /(app)                    home catálogo (lista)
       → toque no card
  → /(app)/imovel/[id]        detalhe Airbnb-like
       → CTA Reservar
            ├─ Modal / bottom sheet “Seleção de datas em breve”
            └─ /(app)/reservar/[id]   stub explicativo
                 → Voltar ao imóvel / catálogo
```

| Tela (Gxx) | Rota | Status Fase 2 |
|------------|------|----------------|
| G01 Home / busca | `/(app)` lista (busca stub textual) | Feito (sem datas reais) |
| G02 Resultados | mesma lista mock | Feito |
| G03 Detalhe | `/(app)/imovel/[id]` | Feito |
| G04 Datas + preço | stub via CTA | Stub only |
| G05 Checkout | — | Fora |

---

## 4. Telas e UX

### 4.1 Home catálogo — `app/(app)/index.tsx`

- Header: logo Matsu + **Sair** + saudação pelo primeiro nome  
- Faixa informativa: “Busca por datas em breve…”  
- `FlatList` de `PropertyCard` tocáveis  
- Estados: loading, erro, lista vazia  
- Dados via `catalogRepository.listPublished()`

### 4.2 Card — `PropertyCard`

| Elemento | Comportamento |
|----------|----------------|
| Foto capa | Primeira de `photos[]` ou `PhotoPlaceholder` |
| Chips | Tipo (`Apartamento` / `Casa` / `Studio`) + **H&S** se `hsEligible` |
| Título | 2 linhas máx. |
| Local | `bairro · cidade` |
| Preço | `formatNightlyPrice` (centavos → BRL) + “/ noite” |
| Rating | ★ média + contagem |

### 4.3 Detalhe — `app/(app)/imovel/[id].tsx`

Ordem das seções (scroll único):

1. **Galeria** full-bleed (`PropertyGallery` — pager + dots; placeholder se sem foto)  
2. **Voltar** flutuante (destino seguro: stack back ou `/(app)`)  
3. Chips tipo + H&S  
4. Título, rating · N avaliações  
5. Local + capacidade  
6. Descrição com “mostrar mais / menos”  
7. Comodidades (chips)  
8. Avaliações (até 3) + “ver todas — em breve”  
9. Regras da propriedade  
10. Nota da Matsu (`hostNote`)  
11. **Barra sticky:** preço/noite + **Reservar**

Modal ao reservar: copy clara de que datas + Mercado Pago vêm na próxima etapa; botão leva ao stub `/reservar/[id]`.

### 4.4 Stub reservar — `app/(app)/reservar/[id].tsx`

- Explica fluxo futuro: datas → resumo de preço → regras → pagamento → confirmação / check-in  
- Voltar com `BackButton` (fallback para detalhe ou home)

---

## 5. Modelo de dados (shape de catálogo)

Alinhado ao domínio `Property` (identificadores em inglês):

```ts
CatalogProperty {
  id, title, description
  propertyType: 'apartment' | 'house' | 'studio' | 'other'
  hsEligible: boolean          // PROP-07
  city, neighborhood?
  nightlyPriceCents, currency: 'BRL'
  capacity
  photos: { url, alt? }[]      // [] → placeholder
  amenities: string[]
  houseRules: string
  hostNote?: string            // concierge Matsu
  ratingAvg, reviewCount
  reviews: { id, authorName, rating, body, createdAt }[]
}
```

**Dinheiro:** sempre centavos no modelo; formatação `pt-BR` na UI.

---

## 6. Mock de imóveis (6 unidades SP)

| ID | Bairro | Tipo | H&S | Diária (mock) | Fotos |
|----|--------|------|-----|---------------|-------|
| `prop-vila-mariana-01` | Vila Mariana | studio | sim | R$ 189 | Unsplash |
| `prop-santana-02` | Santana | apartment | sim | R$ 160 | Unsplash |
| `prop-pinheiros-03` | Pinheiros | apartment | não | R$ 320 | Unsplash |
| `prop-butanta-04` | Butantã | house | não | R$ 240 | **vazio** (placeholder) |
| `prop-liberdade-05` | Liberdade | studio | sim | R$ 149 | Unsplash |
| `prop-moema-06` | Moema | apartment | não | R$ 380 | Unsplash |

Narrativa: metrô, USP/faculdade, consulta/prova, operação Matsu (chaves, limpeza, H&S) — alinhada à reunião 07/12.

---

## 7. Camada de código (mapa)

```
apps/mobile/
  app/(app)/
    index.tsx                 # home catálogo
    imovel/[id].tsx           # detalhe
    reservar/[id].tsx         # stub checkout/datas
  src/features/catalog/
    types.ts                  # CatalogProperty + CatalogRepository
    format.ts                 # preço, tipo, rating, local
    mockProperties.ts         # 6 imóveis
    repository.ts             # adapter mock (delay simulado)
    components/
      PropertyCard.tsx
      PropertyChip.tsx
      PropertyGallery.tsx
      PhotoPlaceholder.tsx
```

### Adapter

```ts
catalogRepository: CatalogRepository = {
  listPublished(): Promise<CatalogProperty[]>
  getById(id): Promise<CatalogProperty | null>
}
```

Troca futura: implementar a mesma interface lendo Firestore `properties` (publicados) **sem** reescrever as telas.

---

## 8. Critérios de aceite (checklist)

| Critério | Status |
|----------|--------|
| Home lista mock com cards tocáveis | Feito |
| Detalhe com seções da spec; placeholders de foto ok | Feito |
| Chips de tipo + H&S quando aplicável | Feito |
| Avaliações, regras e host note do mock | Feito |
| CTA Reservar não quebra — mensagem clara | Feito (modal + stub) |
| Adapter mock → Firestore sem reescrever UI | Feito (`CatalogRepository`) |
| Sem `profileComplete` não acessa catálogo | Feito (gate Fase 1 em `(app)/_layout`) |

---

## 9. Como validar manualmente

1. Conta com perfil completo (Fase 1).  
2. Abrir o app → home deve listar ~6 cards.  
3. Card **Butantã** → detalhe com placeholder “Fotos em atualização”.  
4. Card com H&S → chip verde/teal **H&S** no card e no detalhe.  
5. Scroll do detalhe: descrição, comodidades, reviews, regras, nota Matsu.  
6. **Reservar** → sheet “Seleção de datas” → **Entendi** → stub `/reservar/[id]`.  
7. **Voltar** em detalhe/stub sem ficar preso.  
8. Conta sem `profileComplete` → continua no wizard `(setup)`, não vê catálogo.

Comando: `npm run dev:mobile` (Metro `--clear` se imagens remotas/cache estranharem).

---

## 10. Riscos e próximos passos

| ID | Tema | Nota |
|----|------|------|
| C01 | Fotos Unsplash | Dependem de rede; offline mostra falha de imagem — aceitável no mock |
| C02 | Firestore `properties` | Ainda sem rules/coleção publicada; adapter mock até admin web |
| C03 | Busca por datas | Só copy; G04 é o próximo epic guest |
| C04 | Preço vs comissão | Breakdown completo (PRC-04) só no checkout futuro |
| C05 | Commit | Versionar em commit dedicado da Fase 2 (feito) |

**Próximo epic sugerido:** seletor de datas + resumo de preço (G04) → checkout Mercado Pago (G05) → confirmação e instruções de check-in (G06–G08).

---

## 11. Relação com a Fase 1

| Fase 1 | Fase 2 |
|--------|--------|
| Welcome + auth + wizard | Descoberta de imóveis |
| `profileComplete` | Consome o gate |
| Home placeholder | Home = catálogo |
| Sem domínio Property no app | `features/catalog` |

Não altera Firebase Auth nem campos de `users/{uid}` além do que a Fase 1 já grava.

---

## 12. Documentos

| Documento | Papel |
|-----------|--------|
| [specs/2026-12-08-mobile-onboarding-catalogo.md](specs/2026-12-08-mobile-onboarding-catalogo.md) | Spec (Fase 2 §3) |
| [relatorio-2026-12-08-fase1-mobile-onboarding.md](relatorio-2026-12-08-fase1-mobile-onboarding.md) | Entrega anterior |
| Este arquivo | Entrega Fase 2 |
| [apps/mobile/context.md](../apps/mobile/context.md) | MVP checklist mobile |
| [fluxos-estados-telas.md](fluxos-estados-telas.md) §8.1 | Inventário G01–G03 |

---

## 13. Conclusão

A Fase 2 entrega a **cara de marketplace** do hóspede Matsu: listar, abrir e entender um imóvel (tipo, H&S, preço, regras, concierge) com UX Airbnb-like e dados mock trocáveis. O funil comercial fica preparado até a porta do checkout; pagamento e calendário ficam para o próximo ciclo, sem misturar escopo nesta entrega.
