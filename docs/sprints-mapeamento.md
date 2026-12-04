# Mapeamento — Sprints do cliente → produto

Ordem das Sprints **não é ordem de implementação**. Use com [fluxos-estados-telas.md](fluxos-estados-telas.md) e [demanda-cliente-original.md](demanda-cliente-original.md).

| Sprint | Item do cliente | Módulo | Telas / área | MVP |
|--------|-----------------|--------|--------------|-----|
| **1** | Identidade visual Matsu | 3.1 + design | design-system fase 2+ | v1.1 |
| **1** | Cadastro/acesso usuários | 3.1 auth | G09, A12 | MVP |
| **1** | Perfis Admin, Owner, Guest | RBAC | rotas por papel | MVP |
| **1** | Permissões iniciais | regras §9 | guards API | MVP |
| **1** | Organização por tipo usuário | layouts | design-system § layout | MVP |
| **1** | *(implícito em §8 cliente)* | ops | P01–P08 | MVP parcial |
| **2** | Cadastro apartamentos | 3.2 | O03, A02 | MVP |
| **2** | Fotos | PropertyMedia | O04 | MVP |
| **2** | Endereço/localização | Property | O03 | MVP |
| **2** | Quartos/camas/capacidade | Property | O03 | MVP |
| **2** | Diária, taxas, regras | PricingRule | O06 | MVP |
| **2** | Info gerais | Property | O03 | MVP |
| **2** | Listagem disponíveis | 3.3 | G01, G02 | MVP |
| **3** | Calendário disponibilidade | 3.4 | O05, G04 | MVP |
| **3** | Entrada/saída, períodos | Reservation | G04 | MVP |
| **3** | Cálculo hospedagem | regras §3 | G04, G05 | MVP |
| **3** | Nova reserva + bloqueio | 3.4 | G05, G06 | MVP |
| **3** | Histórico reservas | | G07, O08 | MVP |
| **3** | Dados hóspede | GuestProfile | G09, G10 | MVP |
| **4** | Gateway (estrutura) | PaymentProvider | eventos §4 | MVP mock |
| **4** | Registro pagamento | Payment | G05 | MVP |
| **4** | Comissão Matsu | Commission | ledger | MVP |
| **4** | Líquido proprietário | PayoutLine | O10 | MVP |
| **4** | Status pagamento | Payment | G07, O10 | MVP |
| **4** | Histórico financeiro | | O10, A07 | MVP |
| **4** | Split automático (futuro) | | fora v1 prod | roadmap |
| **5** | Check-in/out | 3.6 | P05, P06, A09 | v1.1 / MVP mínimo |
| **5** | Acesso ao imóvel | CheckInRecord | G08 | MVP |
| **5** | Camareira solicitar/agendar | ServiceOrder | O11, A10 | v1.1 |
| **5** | Status limpeza | ServiceOrder | P02, P04 | MVP |
| **5** | Vínculo à reserva | ServiceOrder | — | MVP |
| **6** | Itens inventário | InventoryItem | O07 | v1.1 |
| **6** | Prevista/encontrada/estado | InventoryCheck | P06 | v1.1 |
| **6** | Fotos conferência | PropertyMedia | P03 | MVP |
| **6** | Ocorrência + histórico | Incident | A11 | v1.1 |
| **7** | Dashboard admin | 3.9 | A01 | MVP |
| **7** | Imóveis, reservas, check-in/out | | A02, A06, A09 | MVP |
| **7** | Camareira, financeiro, ocorrências | | A10, A07, A11 | v1.1 |
| **7** | Expansão/integrações | infra §10 | eventos doc | roadmap |

## Lacunas Sprint vs documento §1–12

| Tópico | Nas Sprints? | No § ampliado? | Repo |
|--------|--------------|----------------|------|
| Vídeos no imóvel | não explícito | §2 sim | PropertyMedia |
| Caução | não | §2 sim | Deposit TBD |
| Condomínio | não | §2 sim | Property |
| Alteração/cancelamento reserva | não explícito | §3 sim | regras RSV |
| Descontos | não explícito | §3 sim | regras PRC |
| Notificações | não explícito | §3 sim | Notification |
| Repasse automático | split futuro | §4 sim | Payout |
| Assinatura eletrônica | não | §10 sim | decisão D19 |
| Milhares de imóveis | expansão S7 | §10 sim | fora v1 escala |
| Perfil camareira | não em S1 | §8 sim | `ops` |

## Critério de “Sprint entregue”

Uma Sprint do cliente está coberta quando todos os itens da coluna “Item” têm implementação ou decisão TBD documentada em [decisoes-cliente.md](decisoes-cliente.md).