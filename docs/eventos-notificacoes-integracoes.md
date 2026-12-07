# Eventos, notificações e integrações

## 1. Eventos de domínio (sugestão)

Implementar como fila interna, webhooks outbound ou tabela `domain_events` — v1 pode ser handlers síncronos + `Notification` rows.

| Evento | Disparado quando | Consumidores típicos |
|--------|------------------|----------------------|
| `property.submitted` | Owner envia imóvel para revisão | admin notificação |
| `property.published` | Imóvel publicado | indexação catálogo |
| `reservation.created` | Reserva criada (draft/pending) | analytics |
| `reservation.confirmed` | Pagamento OK / aprovação | calendar block, ledger, admin, owner |
| `reservation.cancelled` | Cancelamento | liberar datas, refund, notificar |
| `payment.captured` | Gateway confirma | commission, payout line |
| `payment.refunded` | Estorno | ledger adjustment |
| `checkin.completed` | Check-in registrado | guest info, status |
| `checkout.completed` | Check-out registrado | limpeza, inventário, incident |
| `service_order.assigned` | Tarefa para ops | ops push/in-app |
| `service_order.completed` | Limpeza feita | admin, owner |
| `incident.opened` | Divergência | admin |
| `payout.scheduled` | Repasse agendado | owner |
| `payout.completed` | Repasse pago | owner extrato |

---

## 2. Notificações — matriz (rascunho)

Canais: `email`, `in_app`, `whatsapp`, `push` — habilitar conforme D13.

| Evento | guest | owner | admin | ops |
|--------|:-----:|:-----:|:-----:|:---:|
| reservation.confirmed | ✓ | ✓ | ✓ | |
| check-in hoje | ✓ | | ✓ | ✓ |
| check-out hoje | | ✓ | ✓ | ✓ |
| service_order.assigned | | | | ✓ |
| incident.opened | opcional | ✓ | ✓ | |
| payout.completed | | ✓ | | |

Templates PT-BR; variáveis: nome hóspede, endereço, datas, link reserva.

---

## 3. Integrações — v1 vs roadmap

| Integração | v1 | Roadmap |
|------------|----|---------|
| Gateway pagamento | **Mercado Pago** (sandbox → prod) — decisão 07/12 | Split 20% Matsu |
| Webhooks entrada | Endpoint stub + assinatura | Gateway real |
| Object storage (fotos) | Local/dev + interface | S3/R2/compat |
| E-mail (SMTP/Resend) | Opcional | Obrigatório transacional |
| WhatsApp Business | Fora | Se D13 |
| Mapas (Google/OSM) | Link externo ou embed | Geocoding |
| Calendário iCal export | later | Sync externo |
| Channel manager (Airbnb) | Fora | Longo prazo |
| Múltiplos bancos / APIs financeiras | Fora | Briefing longo prazo |
| Identidade federada (Google login) | v1.1 | Opcional guest |

---

## 4. Contrato `PaymentProvider` (esboço)

```ts
// packages/shared — ilustrativo
interface PaymentProvider {
  createPaymentIntent(input: {
    reservationId: string;
    amountCents: number;
    currency: 'BRL';
    payerEmail: string;
    split?: { platformPercent: number; ownerRecipientId: string };
  }): Promise<{ intentId: string; clientSecret?: string; checkoutUrl?: string }>;

  handleWebhook(payload: unknown, signature: string): Promise<PaymentWebhookEvent[]>;
}

type PaymentWebhookEvent =
  | { type: 'payment.captured'; paymentId: string; amountCents: number }
  | { type: 'payment.failed'; paymentId: string; reason: string }
  | { type: 'payment.refunded'; paymentId: string; amountCents: number };
```

Idempotência: tabela `processed_webhook_events(provider, event_id)`.

---

## 5. Observabilidade (proposta)

- Correlation id por `reservation_id` em logs de pagamento e check-in/out.
- Métricas futuras: taxa ocupação, tempo médio limpeza, ocorrências por imóvel.

---

## 6. Segurança de integrações

- Webhooks: validar assinatura; rejeitar replay antigo.
- URLs de mídia: assinadas, TTL; não expor bucket público para inspeções.
- PCI: não persistir PAN; só tokens do gateway.