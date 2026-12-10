# Ops — contas admin

## Admin master (web only)

| Campo | Valor |
|-------|--------|
| UID | `MqaCogv6pCVvn1RLvx5tJltsRU02` |
| Role Firestore | `admin` |
| Doc | `users/MqaCogv6pCVvn1RLvx5tJltsRU02` |
| Código | `@matsu/shared` → `MASTER_ADMIN_UIDS` / `isMasterAdminUid` |

**Segurança:** não existe superfície admin no app mobile (`apps/mobile`). Gestão só em `/painel/*` no web.

O painel web trata esse UID como `admin` mesmo se o doc falhar na leitura (fallback).

Login local: http://localhost:5173/painel/entrar  
Login prod: https://felipe-8c2b2.web.app/painel/entrar  

Não promover outros admins pelo client — só Admin SDK / script / Console (rules bloqueiam mudança de `role` pelo próprio usuário).

### Doc Firestore sugerido

```json
{
  "role": "admin",
  "email": "(e-mail da conta Auth)",
  "displayName": "Admin Matsu",
  "createdAt": "<timestamp>"
}
```
