# Demanda original do cliente — Matsu

Transcrição estruturada do material enviado pelo cliente (via conversa ChatGPT, mensagem com Sprints + seções 1–12).

**Fonte:** material do cliente transcrito a partir do share ChatGPT (somente trecho Matsu — Sprints + §1–12). Link de referência: [chatgpt.com/share/6b12f0ba-8da8-83ea-bfd5-386d8bb23a1a](https://chatgpt.com/share/6b12f0ba-8da8-83ea-bfd5-386d8bb23a1a). O export bruto da conversa **não** fica neste repositório (a conversa incluía outro produto).

**Login (infos iniciais do cliente):** e-mail + senha.

---

## Sprints 1–7 (conteúdo de escopo — ordem de build não obrigatória)

### Sprint 1 — Estrutura da plataforma e acessos

- Identidade visual inicial da Matsu
- Cadastro e acesso de usuários
- Perfis: Administrador, Proprietário e Hóspede
- Estrutura inicial de permissões
- Organização da plataforma por tipo de usuário

> A Sprint 1 do cliente **não lista** camareira/ops; o documento ampliado do cliente (§8) inclui equipe operacional — tratar como escopo confirmado.

### Sprint 2 — Cadastro e apresentação dos imóveis

- Cadastro básico de apartamentos
- Fotos do imóvel
- Endereço e localização
- Quartos, camas e capacidade de hóspedes
- Valor da diária
- Taxas e regras básicas
- Informações gerais do imóvel
- Listagem dos imóveis disponíveis

### Sprint 3 — Disponibilidade e reservas

- Calendário de disponibilidade
- Seleção de entrada e saída
- Consulta de períodos disponíveis
- Cálculo inicial da hospedagem
- Registro de nova reserva
- Histórico de reservas
- Bloqueio das datas reservadas
- Dados básicos do hóspede

### Sprint 4 — Pagamento e controle financeiro

- Estrutura para integração com gateway de pagamento
- Registro do pagamento da reserva
- Cálculo da taxa/comissão da Matsu
- Demonstração do valor líquido do proprietário
- Status do pagamento
- Histórico financeiro simplificado
- Estrutura preparada para futura integração de **split automático**

### Sprint 5 — Check-in, check-out e camareira

- Registro de check-in
- Data e horário da entrada
- Informações de acesso ao imóvel
- Registro de check-out
- Solicitação de serviço de camareira
- Agendamento do serviço
- Status da limpeza
- Vinculação do serviço à reserva

### Sprint 6 — Inventário e ocorrências

- Cadastro simplificado de itens do apartamento
- Lista de bens e equipamentos
- Quantidade prevista e encontrada
- Registro do estado do item
- Observações
- Registro fotográfico
- Criação de ocorrência vinculada à reserva
- Histórico de ocorrências

### Sprint 7 — Painel Matsu e visão geral da operação

- Dashboard administrativo
- Imóveis cadastrados
- Reservas futuras
- Reservas em andamento
- Check-ins e check-outs
- Serviços de camareira
- Indicadores financeiros básicos
- Valores e taxas da Matsu
- Ocorrências abertas
- Visão geral da operação dos imóveis
- Estrutura inicial preparada para futuras integrações e expansão

---

## Documento ampliado do cliente (seções 1–12)

### 1. Objetivo do projeto

Plataforma de reservas e gestão de locações de apartamentos residenciais, **identidade visual Matsu**, experiência semelhante ao **Airbnb**, com foco na gestão integrada dos imóveis administrados pela Matsu.

Proprietário: disponibilizar apartamento, acompanhar reservas, recebimentos e ocupações. Matsu: administrar todo o processo operacional da locação.

### 2. Cadastro e gestão dos imóveis

Cadastro por proprietário; um ou mais apartamentos. Por imóvel:

- Fotos e vídeos
- Endereço e localização
- Quartos, camas e hóspedes
- Regras de utilização
- Valor da diária
- Taxas adicionais
- Caução, quando aplicável
- Horários check-in e check-out
- Itens e equipamentos no apartamento
- Informações do condomínio
- Calendário de disponibilidade

Painel do proprietário para desempenho e utilização do imóvel.

### 3. Sistema de reservas

- Calendário de disponibilidade
- Datas entrada/saída
- Cálculo automático do valor
- Taxas e descontos
- Confirmação, alteração e cancelamento
- Bloqueio automático de datas
- Histórico
- Identificação do hóspede
- Notificações para proprietário, hóspede e Matsu

### 4. Integração financeira e pagamentos

Integração com meios de pagamento e instituições financeiras; repasse automático ao proprietário.

**Split:** valor do hóspede → divisão automática → taxa Matsu + líquido proprietário.

Exemplo: reserva R$ 1.000; taxa X%; líquido R$ XXX; repasse automático conforme regras cadastradas.

Arquitetura preparada para **diferentes bancos, IFs e gateways**, APIs e split — evitar processo manual.

Extrato proprietário: valor bruto, taxas, % Matsu, líquido, data repasse, status, extrato, histórico de recebimentos.

### 5. Serviço de camareira Matsu

Contratação pelo proprietário; solicitação na criação ou encerramento da reserva (automática ou manual).

- Solicitação, agendamento, data/horário, valor
- Vínculo à reserva e status
- Confirmação de execução, observações
- Controle interno Matsu

### 6. Check-in e check-out operacional

**Check-in:** entrada; data/hora; responsável chaves/acesso; condições iniciais; fotos; conferência objetos/equipamentos.

**Check-out:** nova conferência; comparar antes/depois da hospedagem.

### 7. Inventário do apartamento

Inventário digital. Exemplos de itens: TV, geladeira, micro-ondas, cafeteira, talheres, pratos, copos, cadeiras, mesas, roupas de cama, toalhas, eletrodomésticos, móveis, outros.

Conferência no encerramento: item → qtd prevista → qtd encontrada → estado → observação → foto.

Divergência → ocorrência vinculada à reserva e ao hóspede.

### 8. Gestão de acesso (perfis)

**Administrador Matsu:** plataforma, financeiro, imóveis, proprietários, hóspedes, reservas, camareiras, ocorrências.

**Proprietário:** imóvel, calendário, reservas, valores, extratos, repasse, solicitação de serviços, histórico.

**Hóspede:** cadastro, pesquisa, reserva, pagamento, info check-in, histórico.

**Camareira/equipe:** serviços atribuídos, agenda, checklists, execução, fotos, ocorrências.

### 9. Identidade da plataforma

Identidade visual Matsu; experiência profissional, moderna, confiável. Produto próprio; expansão futura: iOS, Android, web, painel admin, portal proprietário, portal operacional.

### 10. Arquitetura e escalabilidade

Crescimento: dezenas → centenas/milhares de imóveis. **API centralizada** para:

- Gateways de pagamento
- Bancos e IFs
- Mensagens/notificações
- Autenticação
- Assinatura eletrônica (se necessário)
- Futuras integrações com plataformas de locação

**Webhooks** para pagamentos, reservas e eventos operacionais.

### 11. Painel de gestão Matsu

Dashboard: imóveis ativos; reservas futuras e em andamento; ocupação; faturamento; comissões/taxas Matsu; valores a repassar; camareira; check-in/out do dia; ocorrências abertas; imóveis indisponíveis; histórico financeiro.

### 12. Objetivo final (cadeia única)

```
Imóvel → anúncio → reserva → pagamento → split financeiro → check-in → hospedagem
→ check-out → conferência → camareira → ocorrência → repasse ao proprietário
```

Reduzir manual, aumentar controle Matsu, experiência completa ao proprietário.

---

## Mapeamento rápido

Detalhe Sprint → módulos → telas: [sprints-mapeamento.md](sprints-mapeamento.md).