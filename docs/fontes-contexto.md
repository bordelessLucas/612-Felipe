# Fontes de contexto do projeto

## Fontes incorporadas

| Fonte | Conteúdo | Documento |
|-------|----------|-----------|
| **Reunião 07/12/2026** | Modelo Matsu, H&S, 20%, MP, concierge | [reuniao-2026-12-07.md](reuniao-2026-12-07.md), [import/reuniao-2026-12-07-transcricao.txt](import/reuniao-2026-12-07-transcricao.txt) |
| Demanda escrita (Sprints) | Escopo original | [demanda-cliente-original.md](demanda-cliente-original.md) |
| Análise funcional | Módulos e perfis | [entendimento-negocio-matsu.md](entendimento-negocio-matsu.md) |
| Scaffold 04/12 | [relatorio-2026-12-04.md](relatorio-2026-12-04.md) | |

## Hierarquia de leitura (agentes)

### Monorepo / negócio

1. [context.md](../context.md)  
2. [reuniao-2026-12-07.md](reuniao-2026-12-07.md) + [decisoes-cliente.md](decisoes-cliente.md)  
3. [regras-negocio.md](regras-negocio.md)  
4. [fluxos-estados-telas.md](fluxos-estados-telas.md)  
5. [arquitetura.md](arquitetura.md)  
6. [demanda-cliente-original.md](demanda-cliente-original.md)  
7. [entendimento-negocio-matsu.md](entendimento-negocio-matsu.md)  

### Por app (quando o agente está perdido)

| App | Entrada |
|-----|---------|
| Web | [apps/web/context.md](../apps/web/context.md) · [apps/web/.rules](../apps/web/.rules) |
| Mobile | [apps/mobile/context.md](../apps/mobile/context.md) · [apps/mobile/.rules](../apps/mobile/.rules) |
| API | [services/api/context.md](../services/api/context.md) · [services/api/.rules](../services/api/.rules) |
| Design | [design-system-agentes.md](design-system-agentes.md) · [design-system.md](design-system.md) |
| Spec Auth fundação | [specs/2026-12-07-fundacao-auth.md](specs/2026-12-07-fundacao-auth.md) |
| Spec mobile onboarding + catálogo (2 fases) | [specs/2026-12-08-mobile-onboarding-catalogo.md](specs/2026-12-08-mobile-onboarding-catalogo.md) |
| Spec painel admin + imóveis (10/12) | [specs/2026-12-10-painel-admin-imoveis.md](specs/2026-12-10-painel-admin-imoveis.md) |
| Spec fechamento funcional pré-Blaze (11/12) | [specs/2026-12-11-fechamento-funcional-pre-blaze.md](specs/2026-12-11-fechamento-funcional-pre-blaze.md) |
| Pendências / estimativa cliente (11/12) | [estimativa-pendencias-matsu.md](estimativa-pendencias-matsu.md) |
| Relatório 14/12 rules + demo + APK | [relatorio-2026-12-14-revisao-rules-demo-apk.md](relatorio-2026-12-14-revisao-rules-demo-apk.md) |
| Relatório Fase 1 mobile (08/12) | [relatorio-2026-12-08-fase1-mobile-onboarding.md](relatorio-2026-12-08-fase1-mobile-onboarding.md) |
| Relatório Fase 2 mobile (08/12) | [relatorio-2026-12-08-fase2-mobile-catalogo.md](relatorio-2026-12-08-fase2-mobile-catalogo.md) |

Regras comuns do git/monorepo: [../.rules](../.rules).

## Import (`docs/import/`)

Somente material **Matsu**: transcrições de reunião, PDFs, brand kit. Não versionar outros produtos.

## Manutenção

- Decisão de **negócio** → `decisoes-cliente.md` + `context.md` (raiz).  
- Decisão só **web** ou só **mobile** → também uma linha no `context.md` do app + `decisoes-cliente.md` se afetar produto.  
- Regras de negócio → `regras-negocio.md`.  
- Convenções de código → `.rules` do app correspondente.