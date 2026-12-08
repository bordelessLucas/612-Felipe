# Relatório — Fase 1 mobile: onboarding robusto

**Projeto:** 612-Felipe · **Marca:** Matsu  
**Data:** 8 de dezembro de 2026  
**App:** `apps/mobile` (hóspede)  
**Spec:** [specs/2026-12-08-mobile-onboarding-catalogo.md](specs/2026-12-08-mobile-onboarding-catalogo.md)  
**Base:** fundação Auth [specs/2026-12-07-fundacao-auth.md](specs/2026-12-07-fundacao-auth.md) · reunião [reuniao-2026-12-07.md](reuniao-2026-12-07.md)

---

## 1. Resumo executivo

A Fase 1 transforma a porta de entrada do app de um onboarding seco + auth mínimo em um **funil profissional de hóspede**: apresentação visual Matsu, autenticação polida e coleta guiada de dados pessoais com gate `profileComplete` antes de qualquer área logada.

| Antes (fundação 07/12) | Depois (Fase 1) |
|--------------------------|-----------------|
| Slides sem foto de produto | Carousel full-bleed com 4 imagens de marketing |
| Cadastro já pedia nome; ia direto ao placeholder | Cadastro só conta (e-mail/senha) → wizard de perfil |
| Sem telefone / CPF / termos | Wizard 3 passos + persistência Firestore |
| Sem gate de perfil | Login/cadastro incompleto sempre reabre o setup |
| Logo/texto soltos | Logo oficial + Voltar em telas empilhadas |

**Aceite da spec Fase 1:** todos os critérios marcados como concluídos.

---

## 2. Objetivo de produto

1. Comunicar **short stay + concierge** (não “travel app” genérico) antes do login.  
2. Separar **criar conta** de **completar perfil hóspede**.  
3. Coletar dados mínimos para operação futura (contato, identificação).  
4. Impedir acesso à área autenticada sem perfil completo.  
5. Manter Firebase Auth da fundação (e-mail/senha, mesmo projeto `felipe-8c2b2`).

**Fora desta fase:** OAuth, recuperar senha (só stub), KYC com foto, catálogo (Fase 2), checkout MP, ops.

---

## 3. Fluxo implementado

```
[primeira abertura]
  → /onboarding (carousel marketing)
       ├─ Pular / Começar / Já tenho conta
       └─ flag AsyncStorage onboardingCompleted

[não autenticado]
  → /(auth)        home auth (logo + CTAs)
  → /(auth)/entrar
  → /(auth)/cadastrar  → Auth + users/{uid} profileComplete:false
                              → /(setup)/dados

[autenticado + profileComplete = false]
  → /(setup)/dados        (1/3 nome + telefone)
  → /(setup)/documento    (2/3 CPF)
  → /(setup)/preferencias (3/3 cidade opcional + termos)
       → profileComplete: true → /(app)

[autenticado + profileComplete = true]
  → /(app)   (home do app — catálogo na Fase 2)
```

Gates nos layouts:

| Layout | Regra |
|--------|--------|
| `app/index.tsx` | Welcome AsyncStorage → auth ou setup/app conforme sessão |
| `(auth)/_layout` | Se logado → setup ou app |
| `(setup)/_layout` | Exige user; se completo → app |
| `(app)/_layout` | Exige user **e** `profileComplete` |

---

## 4. Telas e UX

### 4.1 Welcome (`app/onboarding.tsx`)

- 4 slides horizontais (paging), imagens locais em `assets/marketing/`
- Copy Matsu: short stay, reserva só na plataforma, concierge/chaves/limpeza, H&S / metrô / SP
- CTAs: **Começar** (cadastro), **Já tenho conta** (entrar), **Pular**, **Voltar** entre slides
- Logo Matsu no topo; marca visual full-bleed + overlay escuro

| Asset | Slide |
|-------|--------|
| `welcome-stay.jpg` | Bem-vindo / apartamento |
| `welcome-book.jpg` | Reserve na plataforma |
| `welcome-concierge.jpg` | Concierge e cuidado |
| `welcome-city.jpg` | Cidade / H&S / metrô |

Imagens geradas por IA **uma vez** e versionadas no repo (sem API de imagem em runtime).

### 4.2 Auth (`app/(auth)/`)

| Rota | Conteúdo |
|------|----------|
| `index` | Hero + logo centralizada + Entrar / Criar conta + atalho “Ver apresentação” |
| `entrar` | E-mail/senha; erros DS; link criar conta; stub “esqueci senha — em breve” |
| `cadastrar` | E-mail, senha, confirmar; sem nome (vai no wizard) |

Shell visual: `AuthFormCard` — foto de fundo + card inferior (padrão marketplace), título/subtítulo centralizados com logo.

### 4.3 Setup de perfil (`app/(setup)/`)

| Passo | Rota | Campos | Validação |
|-------|------|--------|-----------|
| 1/3 | `dados` | Nome completo, celular BR | Nome ≥ 3; telefone 10/11 dígitos |
| 2/3 | `documento` | CPF | Dígitos verificadores |
| 3/3 | `preferencias` | Chips cidade / “Outra”, opt-in marketing, aceite termos | Termos obrigatórios |

- Indicador `StepProgress` (barra + “Passo X de 3”)
- Voltar entre passos; no passo 1 **Sair** (logout) — sem dead-end
- Ao concluir: `profileComplete: true` e redireciona ao app

> Grupo de rotas nomeado `(setup)` para não colidir com `app/onboarding.tsx` (welcome).

### 4.4 Marca e navegação (hardening UX)

Convenções gravadas em `apps/mobile/.rules` e `.cursor/rules/matsu-mobile.mdc`:

- **Logo** via `MatsuLogo` — asset fundo branco limpo (`assets/logo-matsu.png`); em hero escuro usa placa branca arredondada (`framed`), centralizada, tamanho ~96–112
- **Voltar** via `BackButton` — `router.back()` ou destino seguro (`/(auth)`, passo anterior, catálogo)
- Usuário não fica preso em telas empilhadas

---

## 5. Modelo de dados (`users/{uid}`)

Estende o documento da fundação Auth.

| Campo | Tipo | Fase 1 |
|-------|------|--------|
| `role` | `'guest'` (self-serve) | create |
| `email` | string | create |
| `displayName` | string \| null | wizard passo 1 (+ Auth `updateProfile`) |
| `phone` | string E.164 (`+55…`) | wizard passo 1 |
| `documentType` | `'cpf'` | wizard passo 2 |
| `documentNumber` | só dígitos | wizard passo 2 |
| `preferredCity` | string \| null | wizard passo 3 (opcional) |
| `marketingOptIn` | boolean | wizard passo 3 |
| `termsAcceptedAt` | ISO string | wizard passo 3 |
| `profileComplete` | boolean | `false` no cadastro → `true` ao concluir |
| `createdAt` / `updatedAt` | serverTimestamp | create / updates |

**Regras Firestore** (`firebase/firestore.rules`): create self com `role == 'guest'`; update self **sem** mudar `role`. Campos novos do perfil passam no update existente.

Helpers: `src/features/auth/br.ts` (máscara/validação CPF e telefone), `profile.ts` (fetch, ensure doc, saves, `isProfileComplete`).

---

## 6. Camada de código (mapa)

```
apps/mobile/
  app/
    onboarding.tsx              # welcome carousel
    index.tsx                   # router raiz + gates
    (auth)/                     # home, entrar, cadastrar
    (setup)/                    # wizard dados → documento → preferencias
    (app)/                      # área logada (gate profileComplete)
  assets/
    logo-matsu.png              # mark fundo branco
    marketing/*.jpg             # 4 slides
  src/
    features/auth/
      AuthProvider.tsx          # user + profile + profileComplete + refresh
      types.ts / profile.ts / br.ts
    components/
      auth/AuthFormCard.tsx
      brand/MatsuLogo.tsx
      ui/BackButton.tsx, Field.tsx, StepProgress.tsx
    lib/onboarding.ts           # AsyncStorage welcome flag
```

`AuthProvider` passou a expor `profile`, `profileComplete` e `refreshProfile()` além de `user` / `role` / `signOut`.

---

## 7. Critérios de aceite (checklist)

| Critério | Status |
|----------|--------|
| Carousel ≥3 slides + imagens em `assets/marketing/` | Feito (4) |
| Copy alinhada ao posicionamento Matsu | Feito |
| Cadastro → `profileComplete: false` → wizard | Feito |
| Login incompleto reabre wizard | Feito |
| Wizard grava campos e seta `profileComplete: true` | Feito |
| UI PT-BR + tokens `matsu-*` | Feito |
| Sem regressão Firebase Auth fundação | Feito (`tsc` ok) |
| Logo + Voltar (regra UX) | Feito |

---

## 8. Como validar manualmente

1. Limpar AsyncStorage do app (ou reinstalar) para ver o welcome de novo.  
2. Percorrer os 4 slides → **Começar**.  
3. Criar conta com e-mail novo → cair em **Seus dados**.  
4. Completar telefone válido, CPF válido, aceitar termos → home autenticada.  
5. Sair → entrar de novo com a mesma conta → **não** deve reabrir o wizard.  
6. (Opcional) Conta antiga só com `displayName`/e-mail → deve reabrir o setup até completar CPF/telefone/termos.  
7. Em entrar/cadastrar: logo centralizada sem frestas; **Voltar** retorna à home auth.

Comandos: na raiz `npm run dev:mobile` · ou em `apps/mobile` `npm run dev` (Metro `--clear` se cache de imagem).

---

## 9. Riscos e pendências

| ID | Tema | Nota |
|----|------|------|
| M01 | CPF obrigatório | Spec prevê flag se o cliente pedir adiar |
| M02 | Termos legais | Checkbox + copy placeholder até texto jurídico |
| M03 | Recuperar senha | Stub “em breve” |
| M04 | Asset logo transparente | Evitado em hero; usar mark fundo branco + `framed` |
| — | Pasta legada `(onboarding)/` | Preferir `(setup)/` como fonte da verdade do wizard; limpar duplicata se ainda existir no disco |

---

## 10. Relação com a Fase 2

A Fase 1 **só** entrega a porta de entrada e o perfil. A home autenticada após `profileComplete` passa a ser o **catálogo** (Fase 2 da mesma spec) — detalhe de imóvel, mock, CTA reservar stub. Datas, Mercado Pago e check-in/out continuam no mapa de fluxos, fora destas duas fases.

---

## 11. Documentos atualizados nesta entrega

| Documento | Mudança |
|-----------|---------|
| [specs/2026-12-08-mobile-onboarding-catalogo.md](specs/2026-12-08-mobile-onboarding-catalogo.md) | Spec 2 fases; Fase 1 marcada implementada |
| [apps/mobile/context.md](../apps/mobile/context.md) | MVP checklist + regra logo/voltar |
| [apps/mobile/.rules](../apps/mobile/.rules) | UX marca + navegação obrigatória |
| [.cursor/rules/matsu-mobile.mdc](../.cursor/rules/matsu-mobile.mdc) | Ponte para logo/Voltar |
| [fontes-contexto.md](fontes-contexto.md) / [context.md](../context.md) | Link da spec |

---

## 12. Conclusão

A Fase 1 fecha o **primeiro contato profissional** do hóspede com a Matsu no mobile: storytelling visual, conta Firebase, perfil operacional mínimo e gates corretos. O app deixa de parecer scaffold de login e passa a comportar-se como produto com onboarding guiado — pronto para a descoberta de imóveis (Fase 2) e, depois, reserva/pagamento.
