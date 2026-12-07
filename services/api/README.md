# @matsu/api

**Agentes:** [context.md](context.md) · [`.rules`](.rules)

Backend Matsu (Firebase Cloud Functions): webhooks Mercado Pago, split, triggers Firestore, jobs.

- **Segredos:** `MERCADOPAGO_ACCESS_TOKEN`, service account — só aqui ou CI, nunca no Vite.
- **Deploy:** incluído no fluxo Firebase quando `firebase deploy --only functions` for habilitado no projeto.

Ver [docs/arquitetura.md](../../docs/arquitetura.md).