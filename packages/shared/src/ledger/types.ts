export const LEDGER_ENTRY_KINDS = ['commission', 'owner_net', 'adjustment'] as const
export type LedgerEntryKind = (typeof LEDGER_ENTRY_KINDS)[number]

export const LEDGER_SOURCES = ['manual', 'mercadopago'] as const
export type LedgerSource = (typeof LEDGER_SOURCES)[number]