# Ops — contas admin

## Admin master (web)

| Campo | Valor |
|-------|--------|
| UID | `6fokUc1NsDSvfnoU7CKGV6tHJbq2` |
| Role Firestore | `admin` |
| Doc | `users/6fokUc1NsDSvfnoU7CKGV6tHJbq2` |
| Código | `@matsu/shared` → `MASTER_ADMIN_UIDS` / `isMasterAdminUid` |

O painel web trata esse UID como `admin` mesmo se o doc falhar na leitura (fallback).

Login: https://felipe-8c2b2.web.app/painel/entrar  

Não promover outros admins pelo client — só Admin SDK / script / Console (rules bloqueiam mudança de `role` pelo próprio usuário).
