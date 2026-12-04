# Decisões do cliente — registro

Preencher colunas **Resposta** e **Data** quando o cliente definir. Até lá, implementação usa `config` ou feature flag — ver [regras-negocio.md](regras-negocio.md).

| ID | Assunto | Pergunta | Resposta | Data | Impacto técnico |
|----|---------|----------|----------|------|-----------------|
| D01 | Modelo de negócio | Qualquer proprietário se cadastra ou só aprovados pela Matsu? | _TBD_ | | Onboarding, moderação, `Property.status` |
| D02 | Publicação imóvel | Imóvel vai ao catálogo automaticamente ou após aprovação admin? | _TBD_ | | `draft` → `published` |
| D03 | Reservas | Confirmação automática ou aprovação Matsu/owner? | _TBD_ | | Estados `pending_approval` |
| D04 | Pagamentos | Qual gateway (MP, Stripe BR, Pagar.me, outro)? | _TBD_ | | Adapter `PaymentProvider` |
| D05 | Split | Percentual/comissão Matsu? Fixo ou por imóvel? | _TBD_ | | `Commission` rules |
| D06 | Repasse | Quando o proprietário recebe? (confirmação / check-in / check-out / D+N) | _TBD_ | | Job `Payout`, ledger |
| D07 | Cancelamentos | Política de reembolso e multas por antecedência | _TBD_ | | `CancellationPolicy` |
| D08 | Caução | Cobrança separada? Retenção no cartão? Devolução quando? | _TBD_ | | Entidade `Deposit` |
| D09 | Camareiras | Equipe CLT Matsu vs prestadores | _TBD_ | | `ServiceOrder` pricing, payroll |
| D10 | Check-in físico | Chave, senha, lock, presencial | _TBD_ | | Campos em `CheckInRecord` |
| D11 | Inventário | Conferência obrigatória em toda entrada/saída? | _TBD_ | | Bloqueio de status sem check |
| D12 | Ocorrências | Quem aprova cobrança ao hóspede / débito ao owner | _TBD_ | | Workflow `Incident` |
| D13 | Notificações | E-mail, WhatsApp, push, in-app (quais na v1) | _TBD_ | | `NotificationChannel` |
| D14 | Aplicativos | Web responsivo vs nativo na v1 | _TBD_ | | Stack deploy |
| D15 | Perfil chaves | Perfil próprio ou `ops` | _TBD_ | | RBAC |
| D16 | Impostos / NF | Matsu emite? Owner emite? | _TBD_ | | Módulo fiscal (futuro) |
| D17 | Multi-imóvel owner | Limites, comissão diferente por imóvel | _TBD_ | | `PricingRule` scope |
| D18 | Hóspede sem conta | Permitir reserva como convidado? | _TBD_ | | Auth guest checkout |
| D19 | Assinatura eletrônica | Necessária em algum fluxo? (cliente §10) | _TBD_ | | Integração futura |
| D20 | Login | Cliente informou **e-mail + senha** | **e-mail + senha** | 2026-12-04 | Telas G09, auth |

## Escopo deste repositório

Este repo é **somente Matsu** (`612-Felipe`). Outros produtos da Borderless não entram na documentação nem em `docs/import/`.

## Decisões de engenharia (time — revisar kickoff)

| ID | Assunto | Proposta atual | Confirmado |
|----|---------|----------------|------------|
| E01 | Stack | TypeScript, web responsivo; **Firebase** (Auth/Firestore/Storage/Hosting via `.env`) | ☑ parcial |
| E02 | App shape | `apps/web` Vite + React; rotas `/`, `/admin`, `/owner`, `/ops` | ☑ scaffold |
| E05 | Banco relacional | PostgreSQL ainda a definir vs Firestore como primário | ☐ |
| E03 | Owner onboarding default | Imóveis só após aprovação admin (seguro) | ☐ |
| E04 | Pagamentos v1 | Ledger + mock provider | ☐ |

Quando **E03** ou **D01** mudarem, atualizar [context.md](../context.md) seção "Fora de escopo / defaults".