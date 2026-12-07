# Matsu — Entendimento geral do negócio

Plataforma de locação por temporada e gestão operacional (**marca Matsu**, administradora de condomínios + concierge).

**Referência de mercado:** [stellastays.com](https://stellastays.com) · **Alinhamento 07/12/2026:** [reuniao-2026-12-07.md](reuniao-2026-12-07.md) (H&S, split 20%, Mercado Pago, operação hotelaria).

> **Navegação:** implementação → [context.md](../context.md). Fluxos → [fluxos-estados-telas.md](fluxos-estados-telas.md). Decisões → [decisoes-cliente.md](decisoes-cliente.md).

---

## Funcionamento esperado

1. **Proprietário cadastra o imóvel** — Informa características, fotos, valores, disponibilidade e regras.
2. **Hóspede encontra e reserva** — Pesquisa apartamentos, escolhe datas, consulta valores e realiza a reserva.
3. **Sistema processa o pagamento** — Registra o pagamento, calcula a comissão da Matsu e o valor do proprietário.
4. **Matsu administra a hospedagem** — Acompanha reservas, check-ins, check-outs e serviços de camareira.
5. **Equipe realiza a operação** — Confere o apartamento, registra fotos, verifica inventário e abre ocorrências.
6. **Proprietário acompanha os resultados** — Visualiza ocupação, reservas, valores, taxas e repasses.

---

## Quem utiliza o sistema?

Quatro perfis principais, cada um com experiência e painel próprios.

### 1. Administrador Matsu

Controla o negócio e a operação geral.

- Gerencia imóveis e proprietários.
- Gerencia hóspedes e reservas.
- Controla pagamentos e repasses.
- Administra camareiras e ocorrências.
- Acompanha indicadores da operação.

### 2. Proprietário

Disponibiliza apartamentos para locação.

- Cadastra um ou mais imóveis.
- Gerencia fotos, valores e regras.
- Consulta disponibilidade e reservas.
- Acompanha faturamento e comissões.
- Consulta valores líquidos e repasses.
- Solicita serviços de camareira.

### 3. Hóspede

Procura e contrata a hospedagem.

- Cria uma conta.
- Pesquisa apartamentos.
- Consulta disponibilidade.
- Escolhe entrada e saída.
- Visualiza o preço da hospedagem.
- Realiza reservas e pagamentos.
- Consulta informações de check-in.
- Acompanha seu histórico.

### 4. Camareira / Equipe operacional

Executa serviços relacionados aos apartamentos.

- Visualiza serviços atribuídos.
- Consulta agenda de limpeza.
- Realiza checklists.
- Registra fotos.
- Atualiza o status da limpeza.
- Registra problemas e ocorrências.

> **Pendência:** O documento também menciona responsáveis pela entrega das chaves, conferência de inventário e acompanhamento de check-in/check-out. Ainda não está definido se essas pessoas terão perfil próprio ou usarão o perfil da equipe operacional.

---

## Grandes módulos do sistema

As sete Sprints enviadas pelo cliente ajudam a identificar módulos, mas **não precisam determinar a ordem de desenvolvimento**. Organização funcional sugerida:

### 3.1. Autenticação e gestão de usuários

- Cadastro e login, identificando o tipo de conta: Administrador Matsu, Proprietário, Hóspede, Camareira/equipe operacional.
- Cada perfil acessa somente funcionalidades da sua responsabilidade.

### 3.2. Cadastro e gestão dos imóveis

Módulo central. O proprietário cadastra vários apartamentos na conta; a Matsu também administra esses imóveis.

Cada apartamento deve ter:

- Nome e descrição.
- Fotos e vídeos.
- Endereço e localização.
- Quartos, camas e capacidade.
- Valor da diária.
- Taxas adicionais.
- Caução.
- Regras de utilização.
- Horários de check-in e check-out.
- Informações do condomínio.
- Equipamentos e itens disponíveis.
- Calendário de disponibilidade.

Cada apartamento é uma entidade própria, vinculada a um proprietário, com configurações, reservas, inventário e histórico próprios.

### 3.3. Catálogo e pesquisa de apartamentos

Experiência semelhante ao Airbnb para o hóspede:

- Visualizar imóveis disponíveis.
- Consultar fotos e informações.
- Conhecer localização e características.
- Ver preços e taxas.
- Consultar disponibilidade.
- Selecionar datas de hospedagem.

**Distinção:** cadastro do imóvel (proprietário ou Matsu) ≠ apresentação e pesquisa (hóspede).

### 3.4. Reservas e calendário

Controla a ocupação dos apartamentos.

**Fluxo esperado:**

1. Hóspede seleciona apartamento.
2. Escolhe data de entrada.
3. Escolhe data de saída.
4. Sistema consulta disponibilidade.
5. Sistema calcula valor da hospedagem.
6. Hóspede confirma a reserva.
7. Sistema registra a reserva.
8. Calendário bloqueia as datas reservadas.

**Também necessário:**

- Alteração de reservas.
- Cancelamentos.
- Aplicação de descontos e taxas.
- Histórico de reservas.
- Identificação do hóspede.
- Notificações para envolvidos.

**Atenção:** definir como evitar duas reservas do mesmo apartamento no mesmo período.

### 3.5. Pagamentos, comissões e repasses

Módulo crítico para o modelo de negócio. Referência ilustrativa de mercado: integrações em plataformas de reserva (ex.: soluções em marketplaces de hospedagem).

O cliente quer divisão automática entre plataforma e proprietário.

**Exemplo ilustrativo:**

| Conceito | Valor |
|----------|-------|
| Valor da reserva | R$ 1.000,00 |
| Comissão Matsu | X% |
| Valor líquido proprietário | R$ XXX |

Percentuais definitivos a definir com o cliente.

**Extrato do proprietário:**

- Valor bruto das reservas.
- Taxas cobradas.
- Comissão da Matsu.
- Valor líquido.
- Data prevista do repasse.
- Status do pagamento.
- Histórico de recebimentos.

Estrutura preparada para gateway e **split automático**. Não basta registrar quanto cada um deve receber: o objetivo é automatizar divisão e repasses.

### 3.6. Check-in e check-out

Cada reserva tem processo operacional de entrada e saída.

**Check-in:**

- Registrar entrada do hóspede (data/horário).
- Identificar responsável pela entrega das chaves.
- Registrar condições iniciais do apartamento.
- Fotografar estado do imóvel.
- Conferir objetos e equipamentos.

**Check-out:**

- Registrar saída.
- Nova conferência e fotos.
- Comparar condições do imóvel.
- Identificar danos ou divergências.

Fundamental para proteger proprietários e dar controle operacional à Matsu.

### 3.7. Camareira e limpeza

Limpeza integrada ao ciclo de reservas.

**Exemplo de fluxo:**

1. Reserva encerrada.
2. Sistema permite solicitar camareira.
3. Matsu agenda o serviço.
4. Equipe recebe a tarefa.
5. Camareira realiza limpeza.
6. Atualiza status.
7. Registra execução e observações.

Serviço com valor, data, horário e vínculo com a reserva.

### 3.8. Inventário e ocorrências

Inventário por apartamento.

**Exemplo:**

| Item | Quantidade prevista |
|------|---------------------|
| Televisão | 1 |
| Geladeira | 1 |
| Micro-ondas | 1 |
| Copos | 6 |
| Pratos | 6 |
| Toalhas | 4 |

Na conferência, a equipe informa quantidade encontrada, estado, observações e fotos.

Divergências geram **ocorrência** vinculada à reserva e ao hóspede (ex.: seis copos antes da hospedagem, quatro no check-out).

### 3.9. Painel administrativo Matsu

Centro de controle da operação (referência de gestão: painéis de operações de locação).

O administrador deve visualizar e administrar:

- Total de imóveis ativos.
- Reservas futuras e em andamento.
- Taxa de ocupação.
- Faturamento, comissões Matsu, valores a repassar.
- Check-ins e check-outs do dia.
- Serviços de camareira.
- Ocorrências abertas.
- Imóveis indisponíveis.
- Histórico financeiro.

Não é só dashboard com gráficos: é ferramenta de acompanhamento e administração da operação.

---

## Como os módulos se conectam

O cliente não quer módulos independentes; tudo deve estar conectado.

### Fluxo completo da plataforma

1. **Cadastro do imóvel** — Proprietário cadastra apartamento, características, fotos e valores.
2. **Disponibilização** — Imóvel no catálogo com calendário de disponibilidade.
3. **Reserva** — Hóspede seleciona datas e reserva.
4. **Pagamento** — Registro de pagamento, taxas e divisão financeira.
5. **Preparação da hospedagem** — Matsu organiza check-in e, se necessário, camareira.
6. **Check-in** — Entrada e condições iniciais.
7. **Hospedagem** — Reserva em andamento.
8. **Check-out** — Saída e conferência.
9. **Inventário e ocorrências** — Divergências, danos e problemas.
10. **Limpeza e encerramento** — Equipe limpa e atualiza status.
11. **Repasse e histórico** — Proprietário acompanha recebimentos e histórico.

---

## O que ainda não está definido pelo cliente

Definições necessárias antes de fechar arquitetura e escopo de implementação.

| Assunto | O que esclarecer |
|---------|------------------|
| Modelo de negócio | Qualquer proprietário cadastra imóveis ou só aprovados pela Matsu? |
| Reservas | Confirmação automática ou aprovação Matsu/proprietário? |
| Pagamentos | Qual gateway? |
| Split | Qual percentual da Matsu? |
| Repasse | Proprietário recebe na confirmação, check-in ou check-out? |
| Cancelamentos | Regras de reembolso e multas? |
| Caução | Como cobrar, reter e devolver? |
| Camareiras | Contratadas pela Matsu ou independentes? |
| Check-in | Chave física, senha, fechadura digital ou entrega presencial? |
| Inventário | Conferência obrigatória em toda entrada e saída? |
| Ocorrências | Quem aprova danos, cobranças e indenizações? |
| Notificações | E-mail, WhatsApp, push ou internas? |
| Aplicativos | Primeiro produto: web responsivo ou mobile? |

**Escopo de longo prazo:** integração com bancos, gateways, APIs, webhooks e expansão para milhares de imóveis — visão futura, não necessariamente v1.

---

## Escopo funcional em cinco áreas

| Área | Conteúdo |
|------|----------|
| **1. Marketplace e experiência do hóspede** | Catálogo, pesquisa, disponibilidade, reservas, cadastro, pagamentos. |
| **2. Portal do proprietário** | Imóveis, valores, calendário, reservas, extratos, recebimentos. |
| **3. Gestão administrativa Matsu** | Usuários, imóveis, proprietários, hóspedes, reservas, financeiro, indicadores. |
| **4. Operação e serviços** | Check-in/out, camareiras, limpeza, inventário, ocorrências. |
| **5. Infraestrutura e integrações** | Autenticação, APIs, gateway, split, webhooks, notificações, expansão. |

---

## Recomendação para começar o projeto

Não começar apenas pela Sprint 1, 2, … em sequência. Primeiro estruturar **fluxos e relações entre entidades** — decisões erradas agora afetam reservas, financeiro e operação depois.

### Entidades iniciais sugeridas

| Entidade | Responsabilidade |
|----------|------------------|
| Usuários | Contas e autenticação |
| Proprietários | Dados dos donos dos imóveis |
| Hóspedes | Dados de quem reserva |
| Imóveis | Apartamentos cadastrados |
| Fotos e mídias | Imagens de imóveis e inspeções |
| Disponibilidade | Datas livres e bloqueadas |
| Reservas | Períodos e hóspedes |
| Pagamentos | Transações financeiras |
| Comissões | Valores da Matsu |
| Repasses | Valores aos proprietários |
| Serviços | Limpeza e camareiras |
| Check-ins / Check-outs | Registros operacionais |
| Inventário | Itens e equipamentos |
| Ocorrências | Problemas e divergências |
| Notificações | Comunicação entre usuários |

**Ponto crítico:** reservas, pagamentos e disponibilidade devem ser pensados **juntos**. Reserva confirmada reflete em calendário, financeiro, agenda operacional e painel do proprietário.

---

## Conclusão: o que o cliente está comprando?

Não é só um app para anunciar apartamentos. É um **sistema próprio para a Matsu operar uma empresa de locação por temporada**.

Três objetivos:

1. **Comercial** — Hóspedes encontram e reservam apartamentos.
2. **Financeiro** — Automatizar cobranças, comissões e repasses.
3. **Operacional** — Controlar entrada, saída, limpeza, inventário e ocorrências.

### Próximo passo documental

Contexto de repositório e agente já derivado deste arquivo ([context.md](../context.md), [.rules](../.rules), [design-system](design-system.md)). **Próximo:** documento funcional de telas e fluxos (por perfil), ou início do scaffold — sem seguir cegamente a ordem das Sprints do cliente.

### Artefatos no repositório

| Documento | Papel |
|-----------|--------|
| [context.md](../context.md) | Índice mestre (agentes) |
| [fluxos-estados-telas.md](fluxos-estados-telas.md) | Fluxos, estados, telas G/O/A/P |
| [regras-negocio.md](regras-negocio.md) | Regras e defaults CONFIG |
| [eventos-notificacoes-integracoes.md](eventos-notificacoes-integracoes.md) | Eventos e integrações |
| [decisoes-cliente.md](decisoes-cliente.md) | Perguntas pendentes D01–D18 |
| [glossario.md](glossario.md) | Terminologia |
| [demanda-cliente-original.md](demanda-cliente-original.md) | Sprints 1–7 + §1–12 (texto cliente) |
| [sprints-mapeamento.md](sprints-mapeamento.md) | Sprint → telas/MVP |
| [fontes-contexto.md](fontes-contexto.md) | Fontes + import ChatGPT |
| [.rules](../.rules) | Convenções de código |
| [design-system.md](design-system.md) | UI fase 1 |

Índice completo: [README.md](../README.md).

---

*Documento base: entendimento funcional Matsu. Última atualização conceitual conforme briefing do cliente.*