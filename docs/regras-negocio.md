# Regras de negócio (rascunho)

Regras **confirmadas** pelo cliente ficam também em [decisoes-cliente.md](decisoes-cliente.md). O que está marcado **TBD** ou **CONFIG** não deve ser hardcoded como definitivo.

---

## 1. Imóvel (`Property`)

| Regra | Detalhe | Status |
|-------|---------|--------|
| PROP-01 | Um imóvel pertence a exatamente um `OwnerProfile` | Confirmado (modelo) |
| PROP-02 | Admin Matsu pode criar/editar qualquer imóvel | Confirmado (briefing) |
| PROP-03 | Imóvel no catálogo só se `status = published` (e política D01/D02) | CONFIG |
| PROP-04 | Campos obrigatórios para publicar: nome, endereço, capacidade, diária, ao menos 1 foto | Proposta eng. |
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
commission_matsu = f(total_guest, rate from D05)  // TBD: sobre bruto ou líquido taxas
owner_net = total_guest - commission_matsu - guest_facing_fees_retained_by_platform (TBD)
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
| RSV-01 | Hóspede identificado (conta ou convidado D18) | TBD |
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
| PAY-03 | Comissão Matsu calculada no momento da captura | Confirmado (intent) |
| PAY-04 | Split automático no gateway quando disponível | Meta longo prazo |
| PAY-05 | Extrato owner: bruto, taxas, comissão, líquido, data repasse, status | Confirmado (briefing) |
| PAY-06 | Momento do repasse | D06 |
| PAY-07 | v1 permite marcar repasse manual pelo admin | Proposta MVP |

---

## 6. Check-in / check-out

| Regra | Detalhe | Status |
|-------|---------|--------|
| CIO-01 | Check-in só para reserva `confirmed` (ou no dia da entrada CONFIG) | Proposta |
| CIO-02 | Registrar responsável entrega chaves | Confirmado (briefing) |
| CIO-03 | Fotos e condições iniciais | Confirmado |
| CIO-04 | Check-out atualiza para `checked_out` e dispara limpeza | Confirmado (fluxo) |
| CIO-05 | Comparar estado check-in vs check-out | Confirmado |
| CIO-06 | Inventário obrigatório | D11 |

---

## 7. Limpeza (`ServiceOrder`)

| Regra | Detalhe | Status |
|-------|---------|--------|
| CLN-01 | Serviço vinculado a `reservation_id` e `property_id` | Confirmado |
| CLN-02 | Tem valor, data, horário | Confirmado (briefing) |
| CLN-03 | Owner pode solicitar; Matsu agenda e atribui ops | Confirmado |
| CLN-04 | Conclusão pode ser pré-requisito para próxima reserva CONFIG | Proposta |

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
| Onboarding owner | Cadastro com revisão admin antes de publicar (D01/D02) |
| Reserva | `pending_payment` → `confirmed` ao pagar (sem aprovação manual) |
| Repasse v1 | Ledger calculado; repasse manual marcado por admin |
| Notificação v1 | In-app + e-mail transacional (se SMTP configurado) |
| Chaves / porteiro | Papel `ops` |

Documentar no PR quando usar default.