# Matsu — Contexto mestre (agentes e desenvolvimento)

**Projeto:** 612-Felipe · **Marca:** Matsu (administradora de condomínios + operação short stay).  
**Última reunião cliente:** [docs/reuniao-2026-12-07.md](docs/reuniao-2026-12-07.md) (7 de dezembro de 2026).

Este arquivo é o **ponto de entrada**. Ordem de leitura: [docs/fontes-contexto.md](docs/fontes-contexto.md).

---

## 1. O que o cliente compra

Não é clone genérico do Airbnb. É **plataforma própria da Matsu** que une:

| Pilar | Entrega |
|-------|---------|
| Comercial | Hóspede reserva **somente pela plataforma**; foco **short stay** e unidades **H&S (Habitação Social)** |
| Financeiro | Pagamento → **conta mestre** → **~20%** PJ administradora + **repasse automático** ao proprietário (conta vinculada) via **Mercado Pago** |
| Operacional | **Concierge:** chave, limpeza (cama, louça), checklist/vistoria, janela entre checkout e próximo check-in |

### Contexto estratégico (reunião 07/12)

- Administradora com condomínios **inteiros** de investidor (locação temporada), financiamento **Caixa** / perfil **habitação social**.
- Airbnb **descredenciou** anúncios que não sejam H&S em SP → oportunidade para quem **aceita H&S**.
- Público-alvo: construtores parceiros + condomínios insatisfeitos com Airbnb (captação comercial).
- Integração pedida: **operacional + financeiro** no mesmo sistema; dashboard para **decisão rápida** (limpar quarto X, entrada dia Y).

### Cadeias de fluxo

**6 passos:** proprietário cadastra (mobiliado + fotos + banco) → hóspede reserva na plataforma → pagamento/split → Matsu opera → equipe limpa/vistoria → proprietário vê repasses.

**11 passos / §12:** ver [fluxos-estados-telas.md](docs/fluxos-estados-telas.md).

**Demanda Sprints:** [demanda-cliente-original.md](docs/demanda-cliente-original.md) · **Auth:** e-mail + senha ([D20](docs/decisoes-cliente.md)).

---

## 2. Perfis RBAC

| Papel | Código | Superfície | UI (decisão) |
|-------|--------|------------|--------------|
| Administradora Matsu | `admin` | Condomínio, financeiro, operação, dashboard | **Desktop-first** |
| Proprietário / anfitrião | `owner` | Imóvel mobiliado, fotos, **conta bancária**, extrato | Web (evoluir) |
| Hóspede | `guest` | Busca, reserva, pagamento | **v1 web responsivo** → **app nativo** (fase 2) |
| Operação / concierge | `ops` | Limpeza, checklist, fotos, chaves | Mobile-friendly |

- Reserva **off-platform proibida** ([D18](docs/decisoes-cliente.md)).
- Chaves e concierge: `ops` ([D15](docs/decisoes-cliente.md)).
- Onboarding **curado** — não marketplace aberto ([D01](docs/decisoes-cliente.md)).

---

## 3. Módulos funcionais (3.1–3.9)

| Módulo | Essencial pós-reunião |
|--------|------------------------|
| 3.1 Auth | E-mail/senha; papéis; identidade **Matsu** (assets D21) |
| 3.2 Imóveis | Mobiliado, fotos, condomínio, flag **H&S**; owner com **dados bancários** |
| 3.3 Catálogo | Hóspede; somente canal oficial |
| 3.4 Reservas | Calendário por período (ex. 3 dias); anti-overbooking |
| 3.5 Pagamentos | **Mercado Pago**; split **20%** / 80% (config); webhooks |
| 3.6–3.8 | Check-in chave; checkout dispara **limpeza**; inventário/checklist |
| 3.9 Admin | Dashboard: **turnover** (saída vs próxima entrada), fila limpeza, financeiro |

Detalhe: [regras-negocio.md](docs/regras-negocio.md), [sprints-mapeamento.md](docs/sprints-mapeamento.md).

### KPIs / filas admin (reforço reunião)

Unidades ativas; reservas; **checkout hoje → tarefa limpeza**; **próximo check-in** com alerta de conflito de prazo; comissões 20%; repasses; ocorrências.

---

## 4. Princípios de arquitetura

1. Reserva + calendário + pagamento + **fila operacional** são um fluxo só.
2. Pagamento sem split modelado = inválido para produção ([D05](docs/decisoes-cliente.md), [D06](docs/decisoes-cliente.md)).
3. `PaymentProvider` = **Mercado Pago** — não acoplar Condoconta no checkout hóspede v1 ([D24](docs/decisoes-cliente.md)).
4. Anti-overbooking, ledger imutável, auditoria por reserva (fotos, checklist).
5. Desenvolvimento **faseado** (~40% inicial) — cliente aceita evolução incremental.

---

## 5. Modelo de dados (resumo)

Ver [glossario.md](docs/glossario.md). Adicionar conceitos:

- `Property.hsEligible` (H&S)
- `Property.furnished` + mídia obrigatória para publicar
- `OwnerProfile.payoutAccount` (MP / dados bancários)
- `ServiceOrder` gerado por **checkout** ou SLA até próximo check-in

---

## 6. Stack e decisões técnicas

| Tema | Decisão |
|------|---------|
| Repositório | **Monorepo MVP** (`apps/web` painel, `apps/mobile` guest/ops, `services/api`, `packages/shared`); evolução → 3 repos ([arquitetura](docs/arquitetura.md), [E07](docs/decisoes-cliente.md)) |
| Banco | **Um** Firestore no MVP (rules em `firebase/`); clientes + Functions |
| App web | `apps/web` Vite + React + Firebase Hosting (`felipe-8c2b2`) |
| Backend | `services/api` (Functions): MP, webhooks, jobs |
| Pagamentos | **Mercado Pago** — adapter + webhooks ([eventos](docs/eventos-notificacoes-integracoes.md)) |
| Comissão default | **20%** `@matsu/shared` `PLATFORM_COMMISSION_BPS=2000` até D17 |
| Admin UI | Desktop-first ([E06](docs/decisoes-cliente.md)) |
| Guest / ops mobile | **Expo + NativeWind** em `apps/mobile` ([E08](docs/decisoes-cliente.md)); guest web v1 em paralelo ([D14](docs/decisoes-cliente.md)) |

### Aberto (não inventar)

Cancelamento, caução, NF, aprovação manual de reserva, canais de notificação — [decisoes-cliente.md](docs/decisoes-cliente.md).

### Fora de v1

App nativo hóspede · integração Condoconta/MyCond no fluxo de reserva · channel manager Airbnb.

---

## 7. MVP sugerido (atualizado)

1. Auth + perfis + property (fotos, H&S, conta owner)  
2. Catálogo + reserva + calendário  
3. **MP sandbox** + ledger 20/80  
4. Admin desktop: dashboard turnover + limpezas  
5. Ops: checklist pós-checkout  
6. Inventário básico  

---

## 8. Documentação

| Arquivo | Conteúdo |
|---------|----------|
| [reuniao-2026-12-07.md](docs/reuniao-2026-12-07.md) | **Alinhamento cliente 07/12** |
| [decisoes-cliente.md](docs/decisoes-cliente.md) | D01–D24 |
| [entendimento-negocio-matsu.md](docs/entendimento-negocio-matsu.md) | Narrativa histórica + módulos |
| [fluxos-estados-telas.md](docs/fluxos-estados-telas.md) | Fluxos e telas |
| [regras-negocio.md](docs/regras-negocio.md) | Regras |
| [demanda-cliente-original.md](docs/demanda-cliente-original.md) | Sprints escritas |
| [design-system.md](docs/design-system.md) | **DS v1** — tokens, logo, alertas (pode mudar com aprovação) |
| [design-system-agentes.md](docs/design-system-agentes.md) | Snapshot para agentes **sem** abrir Figma |
| [design-system-cliente.md](docs/design-system-cliente.md) | Resumo para envio ao Felipe |
| [brand/README.md](docs/brand/README.md) | Logo PNG/JPG (fundo e transparente) |
| [specs/2026-12-07-fundacao-auth.md](docs/specs/2026-12-07-fundacao-auth.md) | Spec fundação Auth + shells web/mobile |
| [specs/2026-12-08-mobile-onboarding-catalogo.md](docs/specs/2026-12-08-mobile-onboarding-catalogo.md) | Mobile: onboarding robusto + catálogo/detalhe (2 fases) |
| [specs/2026-12-10-painel-admin-imoveis.md](docs/specs/2026-12-10-painel-admin-imoveis.md) | Painel web: shell módulos + cadastro/aprovação imóveis |
| [specs/2026-12-11-fechamento-funcional-pre-blaze.md](docs/specs/2026-12-11-fechamento-funcional-pre-blaze.md) | **Fechamento funcional** pré-Blaze: painel reservas/operação manual, mobile catálogo Firestore + proprietário 1º imóvel, fronteira MP |
| [relatorio-2026-12-08-fase1-mobile-onboarding.md](docs/relatorio-2026-12-08-fase1-mobile-onboarding.md) | Relatório entrega Fase 1 mobile (welcome + auth + wizard) |
| [relatorio-2026-12-08-fase2-mobile-catalogo.md](docs/relatorio-2026-12-08-fase2-mobile-catalogo.md) | Relatório entrega Fase 2 mobile (catálogo + detalhe) |
| [arquitetura.md](docs/arquitetura.md) | Monorepo, API, mobile, banco único MVP |
| [relatorio-2026-12-04.md](docs/relatorio-2026-12-04.md) | Entrega scaffold |
| [relatorio-2026-12-07.md](docs/relatorio-2026-12-07.md) | Entrega 07/12 — monorepo, DS, Auth, deploy |
| [relatorio-2026-12-11-fechamento-pre-blaze-eas.md](docs/relatorio-2026-12-11-fechamento-pre-blaze-eas.md) | Entrega 11/12 — fechamento pré-Blaze, reservas manual, mobile owner/guest, EAS |
| [relatorio-2026-12-14-revisao-rules-demo-apk.md](docs/relatorio-2026-12-14-revisao-rules-demo-apk.md) | Entrega 14/12 — rules, gaps demo, Hosting, APK EAS, prints |

Transcrição: [import/reuniao-2026-12-07-transcricao.txt](docs/import/reuniao-2026-12-07-transcricao.txt).

---

## 9. Instruções para agentes

### Onde começar (por pasta)

| Trabalho em | Leia primeiro |
|-------------|----------------|
| `apps/web/` | [apps/web/context.md](apps/web/context.md) + [apps/web/.rules](apps/web/.rules) |
| `apps/mobile/` | [apps/mobile/context.md](apps/mobile/context.md) + [apps/mobile/.rules](apps/mobile/.rules) |
| `services/api/` | [services/api/context.md](services/api/context.md) + [services/api/.rules](services/api/.rules) |
| UI / tokens | [docs/design-system-agentes.md](docs/design-system-agentes.md) (Figma opcional) |
| Auth / shells fundação | [docs/specs/2026-12-07-fundacao-auth.md](docs/specs/2026-12-07-fundacao-auth.md) |
| Mobile onboarding + catálogo | [docs/specs/2026-12-08-mobile-onboarding-catalogo.md](docs/specs/2026-12-08-mobile-onboarding-catalogo.md) |
| Fechar MVP sem checkout MP (Blaze pendente) | [specs/2026-12-11-fechamento-funcional-pre-blaze.md](docs/specs/2026-12-11-fechamento-funcional-pre-blaze.md) |
| `docs/`, negócio, várias apps | Este arquivo + [docs/fontes-contexto.md](docs/fontes-contexto.md) |

### Regras gerais

1. Ler **reunião 07/12** antes de features de pagamento, split ou operação.  
2. Marca **Matsu** na UI; codinome repo pode permanecer `612-Felipe`.  
3. Novas decisões → `decisoes-cliente.md` + este arquivo (e o `context.md` do app se a decisão for só web ou só mobile).  
4. Não reintroduzir conteúdo de outros produtos em `docs/import/`.  
5. Ao **extrair repos**, cada app mantém seu próprio `context.md` / `.rules`; `docs/` de negócio ficam no backend ou em pacote shared de documentação (definir na migração).