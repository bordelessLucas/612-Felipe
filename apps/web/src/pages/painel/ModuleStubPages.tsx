import { ModuleShell } from '@/components/painel/ModuleShell'

export function OwnersModulePage() {
  return (
    <ModuleShell
      title="Proprietários"
      screenId="A04"
      description="Vínculo de owners, contas de repasse e carteira por condomínio."
      hint="Próximo: listar users com role owner e vincular imóveis."
    />
  )
}

export function ReservationsModulePage() {
  return (
    <ModuleShell
      title="Reservas"
      screenId="A06"
      description="Visão global das reservas da plataforma (guest reserva no app)."
      hint="Ativa quando o fluxo de checkout mobile (G05) existir."
    />
  )
}

export function OperationsModulePage() {
  return (
    <ModuleShell
      title="Operação"
      screenId="A09"
      description="Turnover do dia: check-outs, limpeza e próximos check-ins."
      hint="Espelha a operação concierge pedida na reunião 07/12."
    />
  )
}

export function FinanceModulePage() {
  return (
    <ModuleShell
      title="Financeiro"
      screenId="A07"
      description="Comissões (~20%), a repassar e histórico de payouts."
      hint="Depende do ledger pós-Mercado Pago."
    />
  )
}

export function UsersModulePage() {
  return (
    <ModuleShell
      title="Usuários e papéis"
      screenId="A12"
      description="Admin, owner e ops — provisionamento e RBAC."
      hint="Master admin já existe via UID; UI de convite depois."
    />
  )
}
