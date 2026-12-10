# Decisões do cliente — registro

Legenda: **confirmado** na reunião 07/12/2026 quando indicado. Demais itens: `config` até resposta formal — ver [regras-negocio.md](regras-negocio.md).

| ID | Assunto | Pergunta | Resposta | Data | Impacto técnico |
|----|---------|----------|----------|------|-----------------|
| D01 | Modelo de negócio | Marketplace aberto ou curado? | **Curado:** construtores parceiros (condomínios short stay) + captação comercial de condomínios que saíram do Airbnb; não é “qualquer um na rua” | 2026-12-07 | Onboarding, `Property.condominiumId`, aprovação |
| D02 | Publicação imóvel | Auto ou aprovação admin? | **Aprovação admin** (owner → `pending_review`; admin publica). Admin pode publicar direto no cadastro curado. | 2026-12-10 | `draft` / `pending_review` → `published` |
| D03 | Reservas | Aprovação manual? | _TBD_ | | Estados `pending_approval` |
| D04 | Pagamentos | Gateway? | **Mercado Pago** (preferência do cliente) | 2026-12-07 | `MercadoPagoPaymentProvider`, webhooks |
| D05 | Split / comissão | % administradora? | **~20%** por locação (referência Airbnb; validar % exato) | 2026-12-07 | `Commission` default 20%, config |
| D06 | Repasse | Quando proprietário recebe? | **Split na liquidação do pagamento** (conta mestre → PJ admin + conta do owner vinculada) | 2026-12-07 | MP split/marketplace, `Payout` |
| D07 | Cancelamentos | Reembolso e multas | _TBD_ | | `CancellationPolicy` |
| D08 | Caução | Cobrança e devolução | _TBD_ | | `Deposit` |
| D09 | Camareiras | CLT vs terceiros | **Equipe interna** (funcionárias da operação concierge) | 2026-12-07 | `ServiceOrder`, fila admin |
| D10 | Check-in físico | Acesso | **Entrega de chave / operação presencial** pela Matsu | 2026-12-07 | `CheckInRecord`, ops |
| D11 | Inventário / vistoria | Obrigatório? | **Sim no modelo operacional** — apt mobiliado, fotos no cadastro, checklist equipe | 2026-12-07 | `InventoryCheck`, bloqueios futuros |
| D12 | Ocorrências | Aprovação de cobrança | _TBD_ | | `Incident` |
| D13 | Notificações | Canais v1 | _TBD_ | | `NotificationChannel` |
| D14 | Aplicativos | Web vs nativo | **Admin: desktop** (prioridade). **Hóspede: app nativo desejado**; **v1 aceita web responsivo** no browser, app em fase 2 | 2026-12-07 | Roadmap Capacitor/store |
| D15 | Perfil chaves | Perfil próprio? | **Operação (`ops`) / concierge** — sem perfil separado por ora | 2026-12-07 | RBAC |
| D16 | Impostos / NF | Quem emite | _TBD_ | | Fiscal |
| D17 | Comissão por imóvel | Variação | _TBD_ | — default 20% | `PricingRule` |
| D18 | Reserva fora da plataforma | Convidado / off-platform | **Não** — hóspede deve alugar **somente** pela plataforma | 2026-12-07 | Sem bypass, contrato digital |
| D19 | Assinatura eletrônica | Necessária? | _TBD_ | | Futuro |
| D20 | Login | Método | **E-mail + senha** | 2026-12-04 | Auth |
| D21 | Marca | Nome produto | **Matsu** (administradora); logo em `docs/brand/` + [design-system.md](design-system.md) v1 | 2026-12-07 | Figma DS v1; STT “Matsuno” corrigido |
| D22 | Habitação Social (H&S) | Escopo catálogo | **Aceitar e destacar** unidades H&S — diferencial vs Airbnb | 2026-12-07 | Flag `property.hsEligible`, marketing |
| D23 | Conta proprietário | Repasse | **Obrigatório** vincular conta bancária no cadastro do proprietário | 2026-12-07 | `OwnerProfile.payoutAccount` |
| D24 | Condoconta / MyCond | Integrar ao app reservas? | **Fora do v1**; uso atual na operação condomínio; pagamento hóspede via **MP** | 2026-12-07 | Não acoplar v1 |

## Escopo deste repositório

Repo **612-Felipe** = produto **Matsu** (locação + concierge + split). Outros produtos Borderless não entram aqui.

## Decisões de engenharia (time)

| ID | Assunto | Decisão | Status |
|----|---------|---------|--------|
| E01 | Stack | TypeScript, Firebase (auth/hosting), Firestore em uso | ☑ |
| E02 | App shape | Web = painel `/painel/*`; mobile = guest/ops; marketplace web só landing | ☑ 2026-12-07 |
| E04 | Pagamentos v1 | Ledger + **Mercado Pago** (sandbox → produção) | ☑ direção |
| E05 | Banco | Firestore primário no scaffold; PostgreSQL se necessário depois | ☑ parcial |
| E03 | Onboarding imóvel | Aprovação admin (alinha D01 curado) | ☑ default |
| E06 | Admin UI | Layout **desktop-first**; guest mobile-friendly / app futuro | 2026-12-07 |
| E07 | Repos e camadas | **MVP:** monorepo com `apps/web`, `apps/mobile`, `services/api`, `packages/shared`, `firebase/` (um banco). **Futuro:** repos `matsu-web`, `matsu-mobile`, `matsu-backend` (API + shared + rules) | 2026-12-07 |
| E08 | Mobile | **Expo SDK 58**, **Expo Router**, **NativeWind v4** + Tailwind 3.4; `@matsu/shared` | 2026-12-07 |
| E09 | Design system | Figma + [design-system.md](design-system.md); agentes usam [design-system-agentes.md](design-system-agentes.md); **v1 proposta** até aprovação cliente | 2026-12-07 |
| E10 | Fundação Auth | Spec [specs/2026-12-07-fundacao-auth.md](specs/2026-12-07-fundacao-auth.md): mobile onboarding+entrar+cadastrar; web painel só entrar; pós-login placeholder | 2026-12-07 |
| E11 | Admin master | UID `MqaCogv6pCVvn1RLvx5tJltsRU02` → `users/{uid}.role = admin` + `MASTER_ADMIN_UIDS` em `@matsu/shared` (painel **web only**) | 2026-12-10 |

Detalhe: [arquitetura.md](arquitetura.md). Atualizar [context.md](../context.md) quando novas decisões fecharem.