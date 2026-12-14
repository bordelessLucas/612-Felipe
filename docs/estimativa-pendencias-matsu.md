# Pendências Matsu — base para estimativa com o cliente

**Data:** 2026-12-11  
**Uso:** proposta comercial / roadmap pós-entrega de 11/12  
**Referências:** [spec pré-Blaze](specs/2026-12-11-fechamento-funcional-pre-blaze.md) · [relatório 11/12](relatorio-2026-12-11-fechamento-pre-blaze-eas.md) · [sprints-mapeamento](sprints-mapeamento.md) · [fluxos-estados-telas](fluxos-estados-telas.md)

---

## 1. Linha de base — o que já existe (não reestimar como zero)

| Área | Entregue | Observação |
|------|----------|------------|
| Auth e-mail/senha (web + mobile) | Sim | Firebase `felipe-8c2b2` |
| Painel web: imóveis CRUD + aprovação | Sim | A02–A03 |
| Painel web: proprietários CRUD | Sim | A04 |
| Painel web: reservas (modo **manual**), operação, financeiro leitura, ops | Sim | Pré-MP |
| Dashboard admin com KPIs reais | Sim | A01 parcial (owner sem KPIs) |
| Mobile hóspede: onboarding, catálogo Firestore, reserva `pending_payment`, minhas reservas | Sim | Datas em texto, não calendário visual |
| Mobile proprietário: cadastro + wizard 1º imóvel | Sim | PIX + URL foto; sem Storage |
| Domínio shared + rules/indexes (código) | Sim | **Deploy Firestore** pode estar pendente em prod |
| EAS + APK preview | Sim | Rebuild recomendado com `main` atual |
| Mercado Pago ponta a ponta | Não | Aguarda Blaze + credenciais |
| App ops em campo (P01–P08) | Não | Só cadastro ops no painel |

Estimativa do restante = **fechar MVP contratado** + **itens dependentes do cliente** + **evolução v1.1**.

---

## 2. Bloco 0 — Homologação (ops, não feature)

Passos técnicos para o que já foi codificado funcionar em produção/demo.

| # | Passo | Responsável típico | Risco se pular |
|---|--------|-------------------|----------------|
| 0.1 | `npm run deploy:firestore` (rules + índices novos) | Borderless | App/painel: `permission-denied` em reservas |
| 0.2 | `npm run deploy:hosting` (painel com módulos novos) | Borderless | Cliente vê só imóveis antigos no web |
| 0.3 | Novo `eas build` Android APK após `main` atual | Borderless | APK sem reservas/owner |
| 0.4 | Smoke: guest reserva → admin confirma → financeiro → limpeza | Cliente + Borderless | Demo quebrada |
| 0.5 | Ativar plano **Firebase Blaze** (quando for para MP) | **Cliente** | Functions/webhook impossíveis |

**Esforço:** pequeno (horas–1 dia), exceto espera de aprovação Blaze/conta MP.

---

## 3. Bloco 1 — Fechar lacunas do “pré-Blaze” (sem MP automático)

Itens da spec 11/12 ainda incompletos ou frágeis.

| # | Entrega | Descrição | Telas / IDs |
|---|---------|-----------|-------------|
| 1.1 | Filtros e busca reservas (painel) | Status, período, imóvel, hóspede | A06 |
| 1.2 | Repasse / PIX owner no **painel web** | Editar `payoutAccount` no detalhe proprietário | A04, D23 |
| 1.3 | Validação publicação imóvel | Exigir ≥1 foto; campos condomínio/quartos/camas (PROP-08) | A02, O03 |
| 1.4 | Upload fotos (Firebase Storage) | Web + mobile owner; rules `storage.rules` | O04 |
| 1.5 | Owner mobile pós-aprovação | Editar rascunho, banner “publicado”; opcional push polling | D.4 |
| 1.6 | Calendário visual de datas (mobile) | Substituir AAAA-MM-DD; disponibilidade lendo reservas | G04 |
| 1.7 | Busca catálogo (cidade/datas) | Filtro e UX G01–G02 | G01, G02 |
| 1.8 | G08 check-in instructions | Conteúdo editável por reserva (admin) ou template | G08 |
| 1.9 | G10 perfil hóspede | Tela editar dados após setup | G10 |
| 1.10 | Owner web: reservas e extrato (leitura) | O08, O09, O10 leitura do que já existe no Firestore | O08–O10 |
| 1.11 | Financeiro: marcar repasse manual | A08 — flag/lote “pago” + export CSV | A07, A08 |
| 1.12 | Operação: títulos de imóvel, UX turnover | Menos IDs crus na tabela | A09 |
| 1.13 | Anti-overbooking “forte” | Callable Function ou transação server-side | RSV, risco |
| 1.14 | Rules: ops atualizar `service_orders` assigned | App ops futuro | P02, P04 |
| 1.15 | Recuperar senha | Firebase e-mail template | G09 |

**Dependências cliente:** decisões leves (texto check-in, campos obrigatórios imóvel).  
**Esforço relativo:** médio (várias telas web/mobile + Storage).

---

## 4. Bloco 2 — Pagamentos e produção financeira (depende Blaze + Mercado Pago)

**Pré-requisitos do cliente**

- Plano **Firebase Blaze** ativo e faturamento OK  
- Conta **Mercado Pago** (sandbox → produção): access token, webhook URL, política de split/repasse (D04–D06)  
- Onboarding de **recebedores** (owners) no MP, se split no gateway  

| # | Entrega | Descrição |
|---|---------|-----------|
| 2.1 | Épico E: `PaymentProvider` + tipos `Payment` | `packages/shared` + `services/api` |
| 2.2 | Deploy **Cloud Functions** (`health`, checkout, webhook) | `southamerica-east1` |
| 2.3 | Checkout mobile (G05) + web opcional | WebView / deep link MP |
| 2.4 | Webhook idempotente → `reservation.confirmed` + ledger | PAY-08 |
| 2.5 | Substituir botão “Confirmar pagamento (demo)” por fluxo real | Flag `PAYMENTS_MODE` |
| 2.6 | Comissão 20% espelhada no ledger (e no MP se split) | D05 |
| 2.7 | Repasse automático ou semi-automático (D06) | Payout / MP marketplace |
| 2.8 | Estorno parcial/total (mínimo) | Depende **D07** cancelamento |
| 2.9 | Secrets CI: `MERCADOPAGO_*` no EAS + Firebase | Segurança |

**Decisões cliente obrigatórias:** D03 (aprovação reserva), D06 (quando repassa), D07 (cancelamento), % comissão por imóvel (D17).

**Esforço relativo:** alto (backend + mobile + testes sandbox + homologação MP).

---

## 5. Bloco 3 — Operação concierge (mobile `ops`)

Sprint cliente: limpeza, checklist, fotos — **MVP operacional** da reunião 07/12.

| # | Entrega | Telas |
|---|---------|-------|
| 3.1 | Login ops no mobile (sem painel admin) | Auth |
| 3.2 | P01 Hoje — tarefas atribuídas | P01 |
| 3.3 | P02 Detalhe + checklist limpeza | P02 |
| 3.4 | P03 Câmera + upload Storage (vistoria) | P03 |
| 3.5 | P04 Concluir / reportar problema → `Incident` rascunho | P04, A11 |
| 3.6 | Push ou notificação nova tarefa | D13 |
| 3.7 | P05/P06 check-in/out guiado (se ops faz chaves) | v1.1 |

**Esforço relativo:** médio–alto (mobile + Storage + rules ops).

---

## 6. Bloco 4 — Proprietário e imóvel “completos” (além do wizard)

| # | Entrega | Telas / regras |
|---|---------|----------------|
| 4.1 | O01 Dashboard owner (web) | Ocupação, próximas reservas |
| 4.2 | O05 Calendário + bloqueios manuais | `availability_blocks` |
| 4.3 | O06 Taxas, temporada, regras avançadas | `PricingRule` v1.1 |
| 4.4 | O03 wizard completo no web (parity mobile) | Já parcial no web |
| 4.5 | Vínculo **condomínio** / empreendimento | PROP-08, captação comercial |
| 4.6 | Vídeos / galeria rica | PropertyMedia |

**Esforço relativo:** médio.

---

## 7. Bloco 5 — Reservas e políticas (negócio aberto)

| # | Entrega | Depende de |
|---|---------|------------|
| 5.1 | Política cancelamento + UI guest/admin | **D07** |
| 5.2 | Caução (hold/captura) | **D08** |
| 5.3 | Alteração de datas pós-reserva | RSV-03 |
| 5.4 | Aprovação manual de reserva (opcional) | **D03** |
| 5.5 | Hold `pending_payment` com TTL (libera calendário) | AVL-05 |
| 5.6 | Descontos / cupons | PRC-03, v1.1 |

**Esforço relativo:** médio cada item; **bloqueado** até cliente fechar regras.

---

## 8. Bloco 6 — v1.1 / pós-MVP (Sprints 6–7)

| # | Entrega | Telas |
|---|---------|-------|
| 6.1 | Inventário imóvel + conferência checkout | O07, P06 |
| 6.2 | Ocorrências completas | A11 |
| 6.3 | A05 Hóspedes (busca admin) | A05 |
| 6.4 | A10 fila camareira avançada | A10 |
| 6.5 | A13 Configurações (% comissão, políticas) | A13 |
| 6.6 | Notificações e-mail/WhatsApp transacionais | D13 |
| 6.7 | G11 histórico pagamentos guest | G11 |
| 6.8 | NF / fiscal | D16 |
| 6.9 | Identidade visual DS fase 2 (logo/paleta definitiva) | Sprint 1 |

**Esforço relativo:** alto agregado; priorizar com cliente.

---

## 9. Fora do escopo v1 (não estimar como MVP sem pedido explícito)

- Channel manager / Airbnb  
- Condoconta/MyCond no checkout hóspede (D24)  
- Assinatura eletrônica (D19)  
- Guest marketplace web completo (foco mobile D14)  
- Escala “milhares de imóveis”  
- Split 100% automático se MP não suportar modelo exato — fallback manual  

---

## 10. Decisões do cliente que mudam prazo e custo

| ID | Tema | Impacto na estimativa |
|----|------|------------------------|
| — | **Blaze + MP** | Desbloqueia Bloco 2 inteiro |
| D03 | Aprovação manual reserva | +fluxos e telas admin |
| D06 | Regra e automação de repasse | Complexidade MP/split |
| D07 | Cancelamento/reembolso | Webhook estorno, regras |
| D08 | Caução | Novo objeto `Deposit` + UI |
| D13 | Canais notificação | E-mail, push, WhatsApp |
| D17 | Comissão variável por imóvel | Pricing + ledger |
| D01 | Curadoria owner | Já adotado; manter ativação manual |

Sugerir **workshop 1–2h** para fechar D03, D06, D07, D13 antes de orçar Bloco 2 e 5.

---

## 11. Sugestão de fases para proposta (ordem comercial)

```text
Fase 0 — Homologação          Bloco 0
Fase 1 — MVP utilizável       Bloco 1 (+ deploy)
Fase 2 — Pagamentos reais     Bloco 2 (Blaze + MP)
Fase 3 — Operação em campo    Bloco 3
Fase 4 — Owner + calendário   Bloco 4
Fase 5 — Políticas negócio    Bloco 5 (após decisões)
Fase 6 — Evolução v1.1        Bloco 6
```

**MVP “cliente usa no dia a dia” sem cartão:** Fase 0 + Fase 1 (reserva manual + operação painel + APK).  
**MVP “igual reunião 07/12” (pagamento na plataforma):** incluir **Fase 2**.  
**MVP “concierge opera no prédio”:** incluir **Fase 3**.

---

## 12. Matriz rápida Sprint cliente × status

| Sprint | Status resumido |
|--------|-----------------|
| **1** Auth/RBAC/layout | **~80%** — falta recuperar senha, RBAC fino API, ops mobile |
| **2** Imóveis/catálogo | **~60%** — falta Storage, taxas, busca, condomínio |
| **3** Calendário/reserva | **~40%** — reserva manual OK; falta calendário, bloqueio forte, alteração |
| **4** Pagamentos | **~25%** — ledger manual; sem gateway real |
| **5** Check-in/out/limpeza | **~35%** — painel operação; sem app ops nem CheckInRecord |
| **6** Inventário/ocorrências | **~0%** | 
| **7** Dashboard/expansão | **~50%** dashboard; sem ocorrências/integrações |

Percentuais são **orientativos** para conversa comercial, não medição formal.

---

## 13. Anexos para o Felipe

- Painel: https://felipe-8c2b2.web.app/painel/entrar  
- Spec técnica: [2026-12-11-fechamento-funcional-pre-blaze.md](specs/2026-12-11-fechamento-funcional-pre-blaze.md)  
- Relatório entrega: [relatorio-2026-12-11-fechamento-pre-blaze-eas.md](relatorio-2026-12-11-fechamento-pre-blaze-eas.md)