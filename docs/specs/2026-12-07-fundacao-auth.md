# Spec — Fundação Auth + shells iniciais (Web gerencial · App mobile)

**Status:** implementado (fundação)  
**Data:** 2026-12-07  
**Marca / UI:** [design-system.md](../design-system.md) · [design-system-agentes.md](../design-system-agentes.md) (DS v1 **sujeito a aprovação do cliente**)  
**Auth produto:** e-mail + senha ([D20](../decisoes-cliente.md)) · Firebase Auth · mesmo projeto (`felipe-8c2b2`)

---

## 1. Objetivo

Entregar a **fundação de autenticação** e a **cara inicial** de dois produtos no monorepo:

| Produto | App | Público desta fase | Telas |
|---------|-----|--------------------|-------|
| **Painel gerencial** | `apps/web` | `admin`, `owner` (e futuramente ops web se necessário) | Landing gerencial → **Entrar** → pós-login **placeholder** |
| **App Matsu** | `apps/mobile` | `guest`, `ops` | **Onboarding** → **Entrar** / **Cadastrar** → pós-login **placeholder** |

**Fora desta spec:** marketplace público completo, dashboard real, reservas, Mercado Pago, RBAC completo no Firestore, recuperar senha (pode ser stub “em breve”).

**Dentro:** Auth Firebase funcional nos dois; sessão persistida; logout no placeholder; UI alinhada ao DS v1; agentes guiados por docs do repo (não dependem do Figma aberto).

---

## 2. Princípios de produto (tom)

### 2.1 App mobile — “cara de projeto”

- Explicar **o que é a Matsu** e como funciona (short stay + concierge).
- Onboarding em **2–4 slides** (swipe ou “Próximo”), skip opcional.
- Visual: logo, vermelho Matsu, tipografia amigável, CTAs grandes (44px).
- Fluxos: **Entrar** e **Cadastrar** (hóspede/ops self-serve nesta fase; papel default `guest` no cadastro até claim/Firestore).

### 2.2 Web gerencial — “sério e robusto”

- Zero carrossel de marketing. Layout institucional: logo + título + formulário.
- **Somente Entrar** (sem cadastro público). Contas criadas por admin / seed / Console Firebase nesta fase.
- Tom: densidades admin, tipografia sans, CTA primary vermelho contido (não hero promocional).
- Entrada: `/painel` (landing) e `/painel/entrar` (login). Pós-login → `/painel/app` placeholder (sem dashboards `/admin`/`/owner` scaffold até módulos reais).

---

## 3. Personas e papéis nesta fase

| Papel | Mobile | Web gerencial |
|-------|--------|---------------|
| `guest` | Cadastro + login | Não é foco |
| `ops` | Login (conta provisionada) | Opcional depois |
| `admin` / `owner` | Fora | Login no painel |

**Cadastro mobile:** cria usuário Firebase Auth + documento `users/{uid}` com `role: 'guest'` (default). Ops/admin **não** se auto-promovem no client.

**Login web:** qualquer conta Auth válida entra; se `role` ≠ `admin|owner`, ainda assim nesta fase cai no **placeholder gerencial** com aviso “perfil sem acesso ao painel” (não redirecionar para marketplace nesta entrega — evita misturar shells). Alternativa aceitável: mensagem + botão Sair. Spec preferida: **placeholder + aviso + Sair**.

---

## 4. Fluxos (aceite)

### 4.1 Mobile

```
[primeira abertura]
  → Onboarding (slides) ──Skip / Concluir──► Home auth
[Home auth]
  → Entrar ──sucesso──► Placeholder app (logado)
  → Cadastrar ──sucesso──► Placeholder app (logado)
[Placeholder]
  → Sair ──► Home auth
```

Persistir flag `onboardingCompleted` (AsyncStorage / SecureStore leve — AsyncStorage ok v1).

### 4.2 Web gerencial

```
[/painel]
  → CTA “Entrar no painel” → /painel/entrar
[/painel/entrar]
  → sucesso → /painel/app (placeholder)
[/painel/app]
  → Sair → /painel/entrar
```

Usuário já autenticado visitando `/painel/entrar` → redirecionar para `/painel/app`.

---

## 5. Telas — conteúdo

### 5.1 Mobile — Onboarding

| Slide | Título (PT-BR) | Corpo | Visual |
|-------|----------------|-------|--------|
| 1 | Bem-vindo à Matsu | Locação por temporada com operação e confiança. | Logo + fundo surface |
| 2 | Reserve na plataforma | Busque, escolha datas e pague pelo app — só canal oficial. | Ícone/calendário simples |
| 3 | Concierge e cuidado | Chaves, limpeza e checklist entre um hóspede e outro. | Ícone/ops |
| 4 | Pronto para começar | Entre ou crie sua conta. | CTAs Entrar / Cadastrar |

Copy pode ser ajustada; manter tom institucional zen, não genérico Airbnb.

### 5.2 Mobile — Home auth (pós-onboarding)

- Logo Matsu
- Título curto + uma linha de apoio
- Botão **Entrar** (primary)
- Botão **Criar conta** (secondary outline)
- Link discreto “Já vi o onboarding” não necessário se skip já exists

### 5.3 Mobile — Entrar

- Campos: e-mail, senha
- Erro amigável (DS `feedback/error`)
- Link: “Criar conta”
- Submit: Firebase `signInWithEmailAndPassword`

### 5.4 Mobile — Cadastrar

- Campos: nome (display), e-mail, senha, confirmar senha
- Validação: senha mín. 6 (Firebase default); senhas iguais
- Submit: `createUserWithEmailAndPassword` + `updateProfile({ displayName })` + `users/{uid}` Firestore `{ role: 'guest', email, displayName, createdAt }`
- Se Firestore write falhar: usuário Auth existe — mostrar aviso “conta criada; perfil incompleto” e seguir para placeholder (retry perfil depois)

### 5.5 Mobile — Placeholder logado

- “Olá, {nome ou e-mail}”
- Texto: “Sua área está em construção. Em breve reservas e operação.”
- Botão **Sair**

### 5.6 Web — Landing `/painel`

- Fundo `surface/default`, card ou coluna central
- Logo + “Painel Matsu” + subtítulo: “Gestão de imóveis, reservas e operação.”
- CTA único: **Entrar**
- Sem links de cadastro / marketplace nesta página (opcional link texto “Site público” → `/` se o marketplace scaffold existir)

### 5.7 Web — Entrar `/painel/entrar`

- Card sóbrio: e-mail, senha, Entrar
- Sem “Criar conta”
- Erro DS
- Loading no botão

### 5.8 Web — Placeholder `/painel/app`

- Shell mínimo (topbar com logo + Sair) — **não** sidebar completa ainda
- Mensagem: “Fundação pronta. Módulos do painel em desenvolvimento.”
- Se role não admin/owner: aviso warning + Sair

---

## 6. Auth técnico

### 6.1 Compartilhado

- Firebase Auth e-mail/senha
- Mesmo `projectId` / config já em `.env` (web raiz + `apps/mobile/.env`)
- Emuladores: respeitar `VITE_USE_FIREBASE_EMULATORS` (web) e equivalente mobile via `expo.extra`

### 6.2 Web (`apps/web`)

| Item | Detalhe |
|------|---------|
| Client | Já existe `src/lib/firebase/client.ts` |
| Auth API | `signInWithEmailAndPassword`, `signOut`, `onAuthStateChanged` |
| Estado | Hook `useAuth()` (context) com `{ user, loading, role?, signOut }` |
| Role | Ler `users/{uid}.role` após login (opcional async); se doc ausente, `role = null` |
| Guards | Rota `/painel/app` exige `user`; senão redirect `/painel/entrar` |

### 6.3 Mobile (`apps/mobile`)

| Item | Detalhe |
|------|---------|
| Deps | `firebase` JS SDK (mesmo padrão do web) ou `@react-native-firebase/auth` — **preferência:** `firebase` modular + config `expo-constants` (já em `src/lib/firebase/env.ts`) para um código alinhado ao web |
| Client | `src/lib/firebase/client.ts` (criar) espelhando web |
| Auth | Context/provider no `_layout` |
| Persistência | Auth persistence default do SDK web no Expo (funciona no Expo Go); se quebrar, documentar e usar AsyncStorage persistence |
| Guards | Grupo `(app)` logado vs `(auth)` público |

### 6.4 Firestore `users/{uid}` (mínimo)

```ts
{
  role: 'guest' | 'ops' | 'owner' | 'admin'
  email: string
  displayName?: string
  createdAt: Timestamp
  updatedAt?: Timestamp
}
```

Rules: usuário lê/escreve só o próprio doc na create/update limitada (role imutável pelo client após create — ou update bloqueia mudança de `role`). Preferência: **create** pelo client no cadastro; **update** de `role` só Admin SDK depois. Rules v1:

- `read` se `request.auth.uid == userId`
- `create` se `request.auth.uid == userId` e `request.resource.data.role == 'guest'`
- `update` se dono e **não** altera `role` (ou update desabilitado nesta fase)

Atualizar `firebase/firestore.rules` nesta entrega.

---

## 7. Rotas / arquivos (alvo)

### 7.1 Web

```
/painel              → PainelLandingPage
/painel/entrar       → PainelLoginPage
/painel/app          → PainelPlaceholderPage (auth required)
```

Manter `/entrar` atual do marketplace **ou** redirecionar para `/painel/entrar` se for a mesma tela — **decisão:** `/entrar` marketplace guest pode coexistir; painel usa `/painel/entrar` separado (tom diferente). Não misturar copy.

Estrutura sugerida:

```
apps/web/src/
  features/auth/
    AuthProvider.tsx
    useAuth.ts
    components/...
  pages/painel/
    PainelLandingPage.tsx
    PainelLoginPage.tsx
    PainelPlaceholderPage.tsx
  routes/AppRouter.tsx  # incluir rotas painel
```

### 7.2 Mobile

```
app/
  _layout.tsx              # AuthProvider + fonts/splash
  index.tsx                # redirect: onboarding | (auth) | (app)
  onboarding.tsx
  (auth)/
    _layout.tsx
    index.tsx              # home CTAs
    entrar.tsx
    cadastrar.tsx
  (app)/
    _layout.tsx            # exige user
    index.tsx              # placeholder
```

```
src/lib/firebase/client.ts
src/features/auth/...
```

---

## 8. UI / DS

- Tokens: [design-system-agentes.md](../design-system-agentes.md)
- Logo: `docs/brand/logo-matsu-transparent.png` → mobile `assets/` e web `public/`
- Mobile: NativeWind classes `matsu-*` / `feedback-*`
- Web: classes existentes + tokens CSS; card painel com `surface/raised`, borda `border/default`
- Copy PT-BR; identificadores EN

**Se o DS mudar pós-aprovação cliente:** atualizar docs + tokens antes de refinar visuals — não hardcodar hex fora dos tokens.

---

## 9. Critérios de aceite

### Mobile

- [ ] Onboarding aparece na 1ª abertura; Skip e Concluir persistem flag
- [ ] Entrar com conta válida → placeholder
- [ ] Cadastrar cria Auth + `users/{uid}` role guest → placeholder
- [ ] Credenciais inválidas mostram erro sem crash
- [ ] Sair volta para shell auth
- [ ] Sem Firebase env: tela clara (espelhar MissingEnv do web)

### Web

- [ ] `/painel` sóbrio com CTA Entrar
- [ ] `/painel/entrar` autentica e vai a `/painel/app`
- [ ] Sem sessão, `/painel/app` redireciona para login
- [ ] Sair funciona
- [ ] Não há cadastro público no painel

### Comum

- [ ] Mesmo projeto Firebase
- [ ] Rules Firestore atualizadas
- [ ] Docs de agentes apontam DS + esta spec
- [ ] Pós-login **não** implementa módulos de negócio

---

## 10. Fora de escopo (explícito)

- Recuperar senha (pode link desabilitado “Em breve”)
- OAuth Google etc.
- Custom claims Admin SDK
- Dashboard turnover, reservas, MP
- Cadastro de owner/admin pelo app
- Tema escuro
- Testes E2E obrigatórios nesta entrega (smoke manual ok)

---

## 11. Ordem de implementação sugerida

1. Docs agentes DS (este pacote) + rules Firestore users  
2. Web: AuthProvider + rotas `/painel/*` + páginas  
3. Mobile: firebase client + AuthProvider + onboarding + auth routes + placeholder  
4. Smoke: criar user guest no mobile; login admin seed no web  
5. Ajuste visual tokens / logo  

---

## 12. Riscos / decisões abertas

| Tema | Default nesta spec | Alternativa |
|------|--------------------|-------------|
| Role no cadastro mobile | sempre `guest` | escolher guest/ops no form (rejeitado v1) |
| Login web sem role painel | placeholder + aviso | bloquear e forçar logout |
| `/entrar` marketplace | permanece separado | unificar com painel (não) |
| Persistência Auth Expo | SDK default | AsyncStorage se falhar |

---

## 13. Referências

- [context.md](../../context.md)  
- [apps/web/context.md](../../apps/web/context.md) · [apps/mobile/context.md](../../apps/mobile/context.md)  
- [arquitetura.md](../arquitetura.md)  
- [reuniao-2026-12-07.md](../reuniao-2026-12-07.md)  
- Figma DS: https://www.figma.com/design/3GqXNYU7iEWRrKlXhlqAlV  

---

**Próximo passo após aprovação desta spec:** implementar na ordem da §11 (pedir confirmação explícita se quiser só web ou só mobile primeiro).
