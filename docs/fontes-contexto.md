# Fontes de contexto do projeto

Registro de onde veio cada camada de documentação e como incorporar material novo **do cliente Matsu**.

## Fontes já incorporadas

| Fonte | Conteúdo | Refletido em |
|-------|----------|--------------|
| Demanda cliente (Sprints + §1–12) | Escopo oficial Matsu | [demanda-cliente-original.md](demanda-cliente-original.md), [sprints-mapeamento.md](sprints-mapeamento.md) |
| Briefing / análise funcional | Negócio, perfis, módulos, fluxos | [entendimento-negocio-matsu.md](entendimento-negocio-matsu.md), [context.md](../context.md) |
| Sessão Cursor | context, .rules, design system fase 1 | Raiz do repositório |
| Referência mercado | [stellastays.com](https://stellastays.com) | entendimento, context |

### ChatGPT share (só o trecho Matsu)

```
URL de referência: https://chatgpt.com/share/6b12f0ba-8da8-83ea-bfd5-386d8bb23a1a
Data de transcrição da demanda Matsu: 2026-12-04
```

A conversa no link **também contém outro produto** (fora de escopo). **Não versionamos** o export bruto neste repo — apenas o texto Matsu em `demanda-cliente-original.md`.

## A incorporar (somente Matsu)

| Fonte | Como enviar | Destino |
|-------|-------------|---------|
| PDF / DOCX / e-mail do cliente | Arquivo em `docs/import/` | Atualizar demanda, decisoes, fluxos |
| Recorte ChatGPT **só Matsu** | `docs/import/matsu-*.md` | Mesmo processo |
| Figma / brand | Link ou anexo | design-system fase 2+ |

**Não colocar** neste repo exports de conversas ou docs de outros produtos.

## Hierarquia de leitura (agentes)

1. [context.md](../context.md)  
2. [demanda-cliente-original.md](demanda-cliente-original.md)  
3. [entendimento-negocio-matsu.md](entendimento-negocio-matsu.md)  
4. [fluxos-estados-telas.md](fluxos-estados-telas.md)  
5. [regras-negocio.md](regras-negocio.md)  
6. [eventos-notificacoes-integracoes.md](eventos-notificacoes-integracoes.md)  
7. [decisoes-cliente.md](decisoes-cliente.md)  
8. [glossario.md](glossario.md)  

## Manutenção

- Decisão fechada → `decisoes-cliente.md` (+ `context.md` se mudar escopo).  
- Tela/fluxo novo → `fluxos-estados-telas.md`.  
- Evitar duplicar narrativa longa: entendimento = texto; context = índice; demanda-cliente = escopo literal do cliente.