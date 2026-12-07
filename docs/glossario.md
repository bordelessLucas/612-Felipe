# Glossário Matsu

Termos em português (produto) e equivalentes sugeridos no código.

| PT (UI / negócio) | EN (código / API) | Notas |
|-------------------|-------------------|--------|
| Matsu / Administradora | `admin` | Felipe — condomínio, financeiro, operação (desktop) |
| H&S (Habitação Social) | `hsEligible` | Diferencial vs Airbnb; unidades financiamento social |
| Condoconta / MyCond | — | Stack financeira **condomínio** do cliente; fora do checkout v1 |
| Proprietário | `owner` | Dono que cadastra e recebe repasse |
| Hóspede | `guest` | Quem reserva e paga hospedagem |
| Equipe operacional / Camareira | `ops` | Limpeza, checklists, fotos em campo |
| Imóvel / Apartamento | `Property` | Unidade locável |
| Reserva | `Reservation` | Período + imóvel + hóspede |
| Diária | `nightly_rate` / `PricingRule` | Valor por noite |
| Taxa adicional | `fee` / `additional_fee` | Limpeza, serviço, etc. |
| Caução | `deposit` | Regras TBD |
| Disponibilidade | `availability` | Calendário livre/bloqueado |
| Bloqueio manual | `AvailabilityBlock` | Manutenção, uso próprio |
| Check-in | `CheckInRecord` | Entrada operacional |
| Check-out | `CheckOutRecord` | Saída operacional |
| Inventário | `InventoryItem` | Lista esperada no imóvel |
| Conferência | `InventoryCheck` | Snapshot na entrada/saída |
| Ocorrência | `Incident` | Divergência, dano, disputa |
| Serviço de limpeza | `ServiceOrder` | Camareira vinculada à reserva |
| Comissão (Matsu) | `Commission` | Parcela da plataforma |
| Repasse | `Payout` / `PayoutLine` | Valor ao proprietário |
| Extrato | `statement` / ledger view | Leitura para owner |
| Ledger / razão | `LedgerEntry` | Lançamentos imutáveis (sugestão) |
| Split | `payment_split` | Divisão no gateway |
| Gateway | `PaymentProvider` | Adapter externo |

**Perfis futuros (TBD):** entrega de chaves / portaria — provisoriamente `ops` com permissão `ops:checkin_keys`.