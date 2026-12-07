# Fluxos, estados e telas

Documento operacional para implementação. Negócio narrativo: [entendimento-negocio-matsu.md](entendimento-negocio-matsu.md).

---

## 1. Fluxo de reserva (hóspede) — 8 passos

1. Seleciona `Property` (catálogo ou link direto).
2. Define `check_in_date` (entrada).
3. Define `check_out_date` (saída) — noites = intervalo [check_in, check_out) conforme política (definir se checkout day ocupa diária).
4. Sistema calcula disponibilidade (sem sobreposição com `Reservation` confirmada ou `AvailabilityBlock`).
5. Sistema calcula preço: diárias × taxas − descontos (ver [regras-negocio.md](regras-negocio.md)).
6. Hóspede confirma (e paga ou vai para pagamento conforme D03).
7. Sistema persiste `Reservation` e bloqueia calendário.
8. Dispara eventos: financeiro, notificações, fila operacional (ver [eventos-notificacoes-integracoes.md](eventos-notificacoes-integracoes.md)).

**Anti-overbooking (obrigatório):** transação DB com lock em `property_id` + constraint ou função que rejeita overlap; opcional hold temporário (`pending_payment` com TTL).

---

## 2. Máquina de estados — `Reservation`

```
                    ┌─────────────┐
                    │   draft     │ (carrinho / datas escolhidas)
                    └──────┬──────┘
                           │ iniciar pagamento / solicitar
                           ▼
              ┌────────────────────────┐
              │   pending_approval     │ (se D03 = aprovação)
              └───────────┬────────────┘
                          │ aprovado
                          ▼
              ┌────────────────────────┐
              │   pending_payment      │
              └───────────┬────────────┘
                          │ pago (ou admin confirma manual v1)
                          ▼
              ┌────────────────────────┐
              │      confirmed         │──► calendário bloqueado, ledger
              └───────────┬────────────┘
                          │ check-in registrado
                          ▼
              ┌────────────────────────┐
              │     checked_in         │
              └───────────┬────────────┘
                          │ check-out registrado
                          ▼
              ┌────────────────────────┐
              │     checked_out        │──► limpeza, ocorrências, repasse
              └────────────────────────┘

      cancelled (de vários estados, conforme D07)
```

Estados opcionais futuros: `no_show`, `disputed`.

---

## 3. Máquina de estados — `Payment`

```
pending → authorized → captured → (refunded | partial_refund | failed)
```

Sincronizar com gateway via webhook; idempotência por `provider_event_id`.

---

## 4. Máquina de estados — `ServiceOrder` (limpeza)

```
requested → scheduled → assigned → in_progress → completed
                    └→ cancelled
```

Gatilhos típicos: `requested` após `checked_out` ou por owner/admin; `assigned` para usuário `ops`.

---

## 5. Máquina de estados — `Incident`

```
open → under_review → resolved | charge_guest | charge_owner | dismissed
```

Vínculos: `reservation_id`, `property_id`, opcional `inventory_check_id`.

---

## 6. Fluxo operacional pós-reserva

```mermaid
sequenceDiagram
  participant G as guest
  participant S as sistema
  participant A as admin
  participant O as ops

  G->>S: reserva + pagamento
  S->>S: block calendar + ledger
  S->>A: notificação nova reserva
  A->>S: agenda check-in / instruções
  O->>S: check-in + fotos + inventário
  Note over G,S: hospedagem
  O->>S: check-out + conferência
  alt divergência
    S->>S: Incident
    A->>S: resolve ocorrência
  end
  S->>O: ServiceOrder limpeza
  O->>S: limpeza completed
  S->>S: Payout line (quando D06)
```

---

## 7. Fluxo financeiro (conceitual)

1. `Payment.captured` → valor bruto da reserva.
2. Gerar `LedgerEntry` débito/crédito: taxas, `Commission` Matsu, valor líquido owner.
3. `Payout` agrupa linhas elegíveis (regra D06) → status `scheduled` → `paid`.
4. Extrato owner = view sobre ledger + payouts.

Meta produto: split no gateway espelha ledger (quando D04/D05 fechados).

---

## 8. Inventário de telas por perfil

Legenda: **P** público, **A** autenticado, prioridade **MVP** / **v1.1** / **later**.

### 8.1 Hóspede (`guest`) — marketplace

| ID | Tela | Acesso | MVP |
|----|------|--------|-----|
| G01 | Home / busca (local, datas, hóspedes) | P | MVP |
| G02 | Resultados da busca (cards) | P | MVP |
| G03 | Detalhe do imóvel (galeria, regras, mapa) | P | MVP |
| G04 | Seletor de datas + resumo de preço | P/A | MVP |
| G05 | Checkout / pagamento | A | MVP |
| G06 | Confirmação de reserva | A | MVP |
| G07 | Minhas reservas (lista) | A | MVP |
| G08 | Detalhe da reserva + instruções check-in | A | MVP |
| G09 | Cadastro / login | P | MVP |
| G10 | Perfil e dados pessoais | A | MVP |
| G11 | Histórico de pagamentos | A | v1.1 |
| G12 | Mensagens / suporte | A | later |

### 8.2 Proprietário (`owner`)

| ID | Tela | MVP |
|----|------|-----|
| O01 | Dashboard (ocupação, próximas reservas, resumo financeiro) | MVP |
| O02 | Lista de imóveis | MVP |
| O03 | Criar/editar imóvel (wizard ou abas) | MVP |
| O04 | Galeria e mídia do imóvel | MVP |
| O05 | Calendário e bloqueios | MVP |
| O06 | Preços, taxas, regras, caução | MVP |
| O07 | Inventário do imóvel | v1.1 |
| O08 | Lista de reservas do meu imóvel | MVP |
| O09 | Detalhe da reserva | MVP |
| O10 | Extrato financeiro / repasses | MVP |
| O11 | Solicitar serviço de limpeza | v1.1 |
| O12 | Notificações | v1.1 |

### 8.3 Administrador Matsu (`admin`)

| ID | Tela | MVP |
|----|------|-----|
| A01 | Dashboard operacional (KPIs + **turnover**: checkout → limpeza → próximo check-in) | MVP |
| A02 | Imóveis (todos) + filtros status | MVP |
| A03 | Aprovar/publicar imóvel (se D02) | MVP |
| A04 | Proprietários (CRUD / vínculo) | MVP |
| A05 | Hóspedes (busca, histórico) | v1.1 |
| A06 | Reservas (global) + ações cancelar/ajustar | MVP |
| A07 | Financeiro: comissões, a repassar, histórico | MVP |
| A08 | Repasses (lotes / marcar pago manual v1) | MVP |
| A09 | Operação hoje: check-ins, check-outs | MVP |
| A10 | Serviços de camareira (fila, atribuição) | v1.1 |
| A11 | Ocorrências | v1.1 |
| A12 | Usuários e papéis (`ops`, admin) | MVP |
| A13 | Configurações (comissão default, políticas) | v1.1 |

### 8.4 Equipe operacional (`ops`)

| ID | Tela | MVP |
|----|------|-----|
| P01 | Hoje — lista de tarefas | MVP |
| P02 | Detalhe tarefa limpeza + checklist | MVP |
| P03 | Câmera / upload fotos | MVP |
| P04 | Concluir / reportar problema | MVP |
| P05 | Check-in de reserva (se ops faz chaves) | v1.1 |
| P06 | Check-out + inventário guiado | v1.1 |
| P07 | Agenda semanal | v1.1 |
| P08 | Concluídas / histórico | v1.1 |

---

## 9. Fluxos transversais

### Cadastro de imóvel (owner ou admin)

Rascunho → preencher atributos ([context](../context.md)) → mídia → preços → inventário opcional → publicar (ou enviar para aprovação).

### Cancelamento

Solicitante (guest/admin/owner conforme política) → calcular reembolso (D07) → liberar calendário → estornar pagamento / ajustar ledger.

### Alteração de datas

Se disponível novo período → recalcular preço → diferença pagamento/estorno.

---

## 10. Sprints do cliente

Transcrição e mapeamento completo:

- [demanda-cliente-original.md](demanda-cliente-original.md) — Sprints 1–7 + §1–12
- [sprints-mapeamento.md](sprints-mapeamento.md) — tabela Sprint → módulo → telas → MVP

**Login (cliente):** e-mail + senha → telas G09, auth admin/owner/ops.

**Cadeia objetivo final (cliente §12):** imóvel → anúncio → reserva → pagamento → split → check-in → hospedagem → check-out → conferência → camareira → ocorrência → repasse.