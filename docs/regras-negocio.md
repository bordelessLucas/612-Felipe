# Regras de negócio (rascunho)

Fonte recente: [reuniao-2026-12-07.md](reuniao-2026-12-07.md). Regras **confirmadas** em [decisoes-cliente.md](decisoes-cliente.md). **TBD** / **CONFIG** não hardcode definitivo.

---

## 1. Imóvel (`Property`)

| Regra | Detalhe | Status |
|-------|---------|--------|
| PROP-01 | Um imóvel pertence a exatamente um `OwnerProfile` | Confirmado (modelo) |
| PROP-02 | Admin Matsu pode criar/editar imóveis do condomínio / carteira curada | Confirmado |
| PROP-03 | Catálogo só após publicação/aprovação (D01 curado, D02 TBD) | CONFIG |
| PROP-04 | Publicar exige: mobiliado, **fotos** do estado real (não vazio), endereço, capacidade, diária | Confirmado 07/12 |
| PROP-07 | Unidades **H&S (Habitação Social)** identificáveis (`hsEligible`) — diferencial comercial | Confirmado 07/12 |
| PROP-08 | Vínculo a **condomínio** / empreendimento (construtores parceiros) | Confirmado 07/12 |
| PROP-05 | Horários check-in/out default por imóvel; exibidos ao hóspede | Confirmado (briefing) |
| PROP-06 | Regras de utilização texto longo; aceite na reserva (checkbox) | Proposta eng. |

**Status sugeridos:** `draft`, `pending_review`, `published`, `suspended`, `archived`.

---

## 2. Disponibilidade e calendário

| Regra | Detalhe | Status |
|-------|---------|--------|
| AVL-01 | Período reservado bloqueia novas reservas sobrepostas | Confirmado |
| AVL-02 | Bloqueio manual (manutenção) via `AvailabilityBlock` | Confirmado |
| AVL-03 | Owner pode bloquear datas no portal (se permitido pela Matsu) | CONFIG |
| AVL-04 | Política de noite: [check_in, check_out) — checkout não conta como diária extra | Proposta (validar cliente) |
| AVL-05 | Hold em `pending_payment`: TTL CONFIG (ex. 15–30 min) libera datas | Proposta eng. |

---

## 3. Preço da reserva

Fórmula base (implementação):

```
subtotal = sum(nightly_rate for each night in stay)
fees = sum(applicable fees: cleaning, service, etc.)
discounts = coupons or admin adjustments
total_guest = subtotal + fees - discounts
commission_platform = total_guest * 0.20  // default D05 ~20%; CONFIG bps
owner_net = total_guest - commission_platform  // antes de taxas MP se repassadas
```

| Regra | Detalhe | Status |
|-------|---------|--------|
| PRC-01 | Diária pode variar por temporada (futuro: `PricingRule` por intervalo) | v1.1 |
| PRC-02 | Taxas adicionais configuráveis por imóvel | Confirmado (briefing) |
| PRC-03 | Descontos só com permissão admin ou código promocional | Proposta |
| PRC-04 | Exibir breakdown ao hóspede antes de pagar | Confirmado (experiência) |
| PRC-05 | Moeda BRL; formatação pt-BR | Confirmado |

---

## 4. Reserva

| Regra | Detalhe | Status |
|-------|---------|--------|
| RSV-01 | Reserva **somente** pela plataforma; hóspede identificado (conta) | Confirmado D18 |
| RSV-07 | Período visível no calendário (ex. 3 diárias contíguas) | Confirmado 07/12 |
| RSV-08 | No checkout, disparar sinal operacional de limpeza (turnover) | Confirmado 07/12 |
| RSV-02 | Confirmação automática vs aprovação | D03 |
| RSV-03 | Alteração de datas só se disponível + recálculo | Confirmado (módulo) |
| RSV-04 | Cancelamento conforme política D07 | TBD |
| RSV-05 | Notificar admin, owner e guest em mudanças de status | Confirmado (módulo) |
| RSV-06 | Uma reserva gera no máximo um par check-in/check-out ativo | Proposta eng. |

---

## 5. Pagamentos, comissão e repasse

| Regra | Detalhe | Status |
|-------|---------|--------|
| PAY-01 | Registrar pagamento vinculado à `Reservation` | Confirmado |
| PAY-02 | Ledger imutável (estorno = novo lançamento, não apagar) | Proposta eng. |
| PAY-03 | Comissão **~20%** Matsu na captura | Confirmado D05 |
| PAY-04 | Gateway **Mercado Pago**; split/conta mestre → PJ admin + owner | Confirmado D04/D06 |
| PAY-05 | Extrato owner: bruto, comissão, líquido, status | Confirmado |
| PAY-06 | Owner **deve** cadastrar conta para repasse | Confirmado D23 |
| PAY-07 | Condoconta/MyCond: operação condomínio, **não** checkout hóspede v1 | Confirmado D24 |
| PAY-08 | Implementar webhooks MP idempotentes | Engenharia |

---

## 6. Check-in / check-out

| Regra | Detalhe | Status |
|-------|---------|--------|
| CIO-01 | Check-in só para reserva `confirmed` (ou no dia da entrada CONFIG) | Proposta |
| CIO-02 | Registrar responsável entrega chaves | Confirmado (briefing) |
| CIO-03 | Fotos e condições iniciais | Confirmado |
| CIO-04 | Check-out atualiza para `checked_out` e dispara limpeza | Confirmado (fluxo) |
| CIO-05 | Comparar estado check-in vs check-out | Confirmado |
| CIO-06 | Checklist/vistoria operacional (mobiliado) | Confirmado D11 |

---

## 7. Limpeza (`ServiceOrder`)

| Regra | Detalhe | Status |
|-------|---------|--------|
| CLN-01 | Serviço vinculado a `reservation_id` e `property_id` | Confirmado |
| CLN-02 | Tem valor, data, horário | Confirmado (briefing) |
| CLN-03 | Matsu agenda; **funcionárias internas** (`ops`) — D09 | Confirmado |
| CLN-04 | Escopo: arrumar cama, **lavar louça**, preparar para próximo hóspede | Confirmado 07/12 |
| CLN-05 | Dashboard alerta: checkout hoje + próximo check-in; exigir janela de turnover | Confirmado 07/12 |
| CLN-06 | Bloquear/agendar próxima reserva se limpeza não concluída | CONFIG |

---

## 8. Inventário e ocorrências

| Regra | Detalhe | Status |
|-------|---------|--------|
| INV-01 | Inventário mestre por imóvel (`InventoryItem`); exemplos cliente: TV, geladeira, micro-ondas, cafeteira, talheres, pratos, copos, cadeiras, mesas, roupa de cama, toalhas, eletrodomésticos, móveis, outros | Confirmado |
| INV-02 | `InventoryCheck` no check-in e/ou check-out com qtd, estado, fotos | Confirmado |
| INV-03 | Divergência abre `Incident` com link hóspede/reserva | Confirmado |
| INC-01 | Workflow de aprovação de cobrança | D12 |
| INC-02 | Estados: ver [fluxos-estados-telas.md](fluxos-estados-telas.md) | Proposta |

Exemplo briefing: 6 copos esperados, 4 no checkout → ocorrência documentada.

---

## 9. Permissões (resumo RBAC)

| Ação | admin | owner | guest | ops |
|------|:-----:|:-----:|:-----:|:---:|
| Publicar imóvel qualquer | ✓ | próprio* | | |
| Ver reservas globais | ✓ | | | |
| Ver reservas do imóvel | ✓ | ✓ | | atribuídas |
| Minhas reservas como hóspede | | | ✓ | |
| Financeiro global | ✓ | | | |
| Extrato próprio | | ✓ | | |
| Executar check-in/out | ✓ | | | ✓ |
| Atualizar limpeza | ✓ | solicitar | | ✓ |
| Resolver ocorrência | ✓ | ver** | | criar |

\* conforme D01/D02  
\** owner vê ocorrências dos seus imóveis — proposta

---

## 10. Defaults seguros (até cliente responder)

Usar quando precisar implementar sem bloqueio:

| Tema | Default CONFIG |
|------|----------------|
| Onboarding owner | Carteira curada + revisão admin (D01) |
| Reserva | `pending_payment` → `confirmed` ao pagar MP |
| Comissão | 20% plataforma (`PLATFORM_COMMISSION_BPS=2000`) |
| Repasse | Split MP quando credenciais prontas; senão ledger + fila manual |
| Notificação v1 | In-app + e-mail transacional (se SMTP configurado) |
| Chaves / porteiro | Papel `ops` |

Documentar no PR quando usar default.