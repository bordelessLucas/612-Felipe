# Matsu — Contexto mestre (agentes e desenvolvimento)

**Projeto:** 612-Felipe · Plataforma de locação por temporada **e** gestão operacional da Matsu.

Este arquivo é o **ponto de entrada**: síntese acionável + links para detalhe. Leitura recomendada completa na ordem de [docs/fontes-contexto.md](docs/fontes-contexto.md).

---

## 1. O que o cliente compra (não negociar o núcleo)

Não é marketplace genérico. É **sistema próprio** para a Matsu operar temporada com:

| Pilar | Entrega |
|-------|---------|
| Comercial | Hóspede descobre, vê preço/datas, reserva e paga |
| Financeiro | Cobrança, comissão Matsu, repasse ao proprietário — **meta: split automático**, não planilha |
| Operacional | Check-in/out, limpeza, inventário, ocorrências, painel do dia |

Referência de mercado: [stellastays.com](https://stellastays.com).

**Demanda oficial (Sprints 1–7 + §1–12):** [docs/demanda-cliente-original.md](docs/demanda-cliente-original.md) · import ChatGPT: [fontes-contexto.md](docs/fontes-contexto.md).

Narrativa / análise: [docs/entendimento-negocio-matsu.md](docs/entendimento-negocio-matsu.md).

**Auth (cliente):** login com **e-mail e senha** ([D20](docs/decisoes-cliente.md)).

### Cadeia em 6 passos

Proprietário cadastra → hóspede reserva → pagamento/divisão → Matsu administra hospedagem → equipe opera (fotos, inventário, ocorrências) → proprietário vê ocupação e repasses.

### Cadeia integrada em 11 passos

Cadastro → catálogo → reserva → pagamento → preparação → check-in → hospedagem → check-out → inventário/ocorrências → limpeza → repasse/histórico.

**Cadeia §12 (cliente):** imóvel → anúncio → reserva → pagamento → split → check-in → hospedagem → check-out → conferência → camareira → ocorrência → repasse.

Ver [fluxos-estados-telas.md](docs/fluxos-estados-telas.md) e [sprints-mapeamento.md](docs/sprints-mapeamento.md).

---

## 2. Perfis RBAC

| Papel | Código | Superfície | Rotas sugeridas |
|-------|--------|------------|-----------------|
| Administrador Matsu | `admin` | Controle global operação + financeiro | `/admin/*` |
| Proprietário | `owner` | Imóveis, calendário, reservas, extrato | `/owner/*` |
| Hóspede | `guest` | Marketplace + conta | `/`, `/busca`, `/conta/*` |
| Equipe operacional | `ops` | Campo: limpeza, checklists, fotos | `/ops/*` |

- Papéis em `user_roles`; checagem em **toda mutação**.
- **Admin também gerencia imóveis** (não só owner).
- Chaves/portaria: perfil **TBD** → tratar como `ops` + permissão até [D15](docs/decisoes-cliente.md).

### Capacidades (checklist do briefing)

**`admin`:** imóveis e proprietários; hóspedes e reservas; pagamentos e repasses; camareiras e ocorrências; indicadores; **administrar o dia** (check-in/out, limpezas) — não só dashboard.

**`owner`:** N imóveis; fotos, valores, regras; disponibilidade e reservas; faturamento, comissões, líquido, repasses; solicitar camareira.

**`guest`:** conta; busca tipo Airbnb; datas; preço; reserva e pagamento; info check-in; histórico.

**`ops`:** serviços atribuídos; agenda limpeza; checklists; fotos; status limpeza; problemas/ocorrências.

---

## 3. Módulos funcionais (mapa 3.1–3.9)

Ordem de **implementação** = domínio/fluxo, **não** número das Sprints. Conteúdo das 7 Sprints: [demanda-cliente-original.md](docs/demanda-cliente-original.md).

| Módulo | Conteúdo essencial | Doc |
|--------|-------------------|-----|
| 3.1 Auth | **E-mail + senha**; cadastro por papel; identidade Matsu (Sprint 1) | [regras §9](docs/regras-negocio.md) |
| 3.2 Imóveis | `Property` + atributos abaixo; owner + admin | entendimento §3.2 |
| 3.3 Catálogo | Vitrine hóspede; **cadastro ≠ catálogo** | design-system marketplace |
| 3.4 Reservas | 8 passos, bloqueio, alteração, cancelamento, descontos, notificações, anti-overbooking | [fluxos §1–2](docs/fluxos-estados-telas.md) |
| 3.5 Pagamentos | Ledger, comissão, extrato, adapter split | [regras §5](docs/regras-negocio.md), [eventos](docs/eventos-notificacoes-integracoes.md) |
| 3.6 Check-in/out | Chaves, fotos, conferência, comparação saída | [regras §6](docs/regras-negocio.md) |
| 3.7 Limpeza | `ServiceOrder` pós-reserva; valor, data, hora | [fluxos §4](docs/fluxos-estados-telas.md) |
| 3.8 Inventário | Itens por imóvel; conferência → `Incident` | [regras §8](docs/regras-negocio.md) |
| 3.9 Painel admin | KPIs + filas operacionais (ver lista abaixo) | [fluxos §8.3](docs/fluxos-estados-telas.md) |

### Atributos `Property` (cadastro)

Nome, descrição, fotos/vídeos, endereço/localização, quartos/camas/capacidade, diária, taxas adicionais, caução, regras de uso, horários check-in/out, informações do condomínio, equipamentos/itens, calendário de disponibilidade.

### KPIs / filas painel admin (3.9)

Imóveis ativos; reservas futuras e em andamento; taxa de ocupação; faturamento; comissões Matsu; valores a repassar; check-ins/check-outs **do dia**; serviços camareira; ocorrências abertas; imóveis indisponíveis; histórico financeiro.

---

## 4. Princípios de arquitetura

1. **Reserva + disponibilidade + pagamento** juntos: confirmar → bloqueia calendário → ledger → agenda ops.
2. **`Property` agregado central** (mídia, preço, calendário, inventário, histórico).
3. **Módulos conectados** — seguir cadeia de 11 passos.
4. **Anti-overbooking:** transação + constraint overlap; hold opcional em `pending_payment` ([AVL-05](docs/regras-negocio.md)).
5. **Financeiro:** comissão e repasse modelados cedo; gateway/split via adapter.
6. **Auditoria:** check-in/out, fotos, inventário atrelados à `Reservation`.
7. **Ledger imutável** (estorno = lançamento compensatório).

---

## 5. Modelo de dados (resumo)

Glossário PT↔EN: [docs/glossario.md](docs/glossario.md).

```
User ── OwnerProfile / GuestProfile ── roles: admin|owner|guest|ops

OwnerProfile ──< Property ── PropertyMedia, PricingRule, AvailabilityBlock, InventoryItem

GuestProfile ──< Reservation ── Payment, Commission, PayoutLine, LedgerEntry*
                               ── CheckInRecord, CheckOutRecord
                               ── ServiceOrder, Incident
                               ── Notification

ServiceOrder ── assignedTo ── User(ops)
```

| Entidade | Notas |
|----------|--------|
| `Reservation` | Estados: [fluxos §2](docs/fluxos-estados-telas.md) |
| `Payment` | Estados + webhooks idempotentes |
| `Deposit` | Caução — regras D08 |
| `InventoryCheck` | Snapshot check-in/out |
| `Incident` | Divergência/dano; workflow D12 |

**Telas planejadas:** ~12 guest, ~12 owner, ~13 admin, ~8 ops — IDs G/O/A/P em [fluxos §8](docs/fluxos-estados-telas.md).

---

## 6. Stack e decisões técnicas

### Alinhado ao briefing

| Tema | Decisão |
|------|---------|
| UI / docs negócio | PT-BR |
| Mercado | Brasil, BRL |
| v1 formato | Web responsivo (até D14) |
| Build order | Domínio, não Sprint # |

### Proposta engenharia (kickoff)

TypeScript · PostgreSQL · app único com rotas por papel · **API centralizada** (cliente §10) · auth e-mail/senha + roles · object storage mídia · `PaymentProvider` mock/sandbox na v1 · **webhooks** para pagamento/reserva/operação (produção em roadmap).

Cliente prevê escala dezenas → milhares de imóveis; assinatura eletrônica opcional ([D19](docs/decisoes-cliente.md)).

Registrar confirmação em [decisoes-cliente.md § E](docs/decisoes-cliente.md).

### Decisões de negócio abertas

Tabela **D01–D18**: [docs/decisoes-cliente.md](docs/decisoes-cliente.md). **Não inventar** — usar CONFIG/flags. Defaults seguros: [regras §10](docs/regras-negocio.md).

**Longo prazo (fora v1):** multi-banco, webhooks produção em escala, milhares de imóveis, apps nativos, WhatsApp, channel manager, split produção obrigatório.

---

## 7. Cinco áreas de produto

1. Marketplace / hóspede  
2. Portal proprietário  
3. Admin Matsu  
4. Operação e serviços  
5. Infra e integrações  

---

## 8. MVP sugerido (integrado)

1. Auth + roles + properties (admin/owner, aprovação CONFIG)  
2. Catálogo + busca + disponibilidade + reserva com bloqueio  
3. Pagamento + ledger comissão/repasse (mock provider)  
4. Admin dashboard + reservas + financeiro resumido  
5. Check-in/out + fotos + inventário + incident básico  
6. `ServiceOrder` para ops  

Mapear entregas às telas MVP em [fluxos §8](docs/fluxos-estados-telas.md).

---

## 9. Fora de escopo v1 (default)

Apps nativos · escala massiva · split/banco produção · WhatsApp/push · IoT fechadura · BI/ML/channel manager · perfil chaves dedicado · marketplace 100% self-service sem moderação (usar default aprovação admin).

---

## 10. Documentação do repositório

| Arquivo | Conteúdo |
|---------|----------|
| **context.md** | Este índice mestre |
| [.rules](.rules) | Código, pastas, commits, segurança |
| [.cursor/rules/matsu.mdc](.cursor/rules/matsu.mdc) | Resumo Cursor always-on |
| [docs/entendimento-negocio-matsu.md](docs/entendimento-negocio-matsu.md) | Negócio narrativo completo |
| [docs/fluxos-estados-telas.md](docs/fluxos-estados-telas.md) | Fluxos, estados, telas G/O/A/P |
| [docs/regras-negocio.md](docs/regras-negocio.md) | Regras, preços, RBAC, defaults |
| [docs/eventos-notificacoes-integracoes.md](docs/eventos-notificacoes-integracoes.md) | Eventos, notificações, PaymentProvider |
| [docs/decisoes-cliente.md](docs/decisoes-cliente.md) | Perguntas/respostas cliente + eng. |
| [docs/glossario.md](docs/glossario.md) | Termos |
| [docs/demanda-cliente-original.md](docs/demanda-cliente-original.md) | Sprints 1–7 e §1–12 do cliente |
| [docs/sprints-mapeamento.md](docs/sprints-mapeamento.md) | Sprint → telas/MVP |
| [docs/fontes-contexto.md](docs/fontes-contexto.md) | Fontes + [link ChatGPT](https://chatgpt.com/share/6b12f0ba-8da8-83ea-bfd5-386d8bb23a1a) |
| [docs/import/](docs/import/) | Anexos futuros **somente Matsu** (sem export de outros produtos) |
| [docs/design-system.md](docs/design-system.md) | UI fase 1 |

`docs/import/` — apenas material Matsu (PDF, recortes); não versionar conversas de outros projetos.

---

## 11. Instruções para agentes

1. Ler **este arquivo** e, para a tarefa: módulo relevante em **fluxos** + **regras** + **decisoes**.  
2. Qualquer mudança em reserva/disponibilidade/financeiro: impacto triplo.  
3. UI: [design-system](docs/design-system.md); sem tokens de marca não publicados.  
4. Código: [.rules](.rules); identificadores EN, copy PT-BR.  
5. Nova decisão do cliente → `decisoes-cliente.md` + linha aqui se mudar escopo.  
6. Material novo do **cliente Matsu** → `docs/import/` + [fontes-contexto.md](docs/fontes-contexto.md). Demanda já transcrita: [demanda-cliente-original.md](docs/demanda-cliente-original.md).