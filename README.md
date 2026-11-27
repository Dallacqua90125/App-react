# ReservaFácil — Web + Mobile

Sistema acadêmico de **reservas de salas e recursos** (laboratórios, salas de reunião, equipamentos), com:

- **Web** em React (Vite + TypeScript)
- **Mobile** em React Native (Expo)
- **Banco e autenticação** no Supabase (PostgreSQL + Auth + RLS)

## Membros do grupo

> Substitua pelos nomes completos de todos os integrantes.

1. **[NOME COMPLETO DO MEMBRO 1]**
2. **[NOME COMPLETO DO MEMBRO 2]**
3. **[NOME COMPLETO DO MEMBRO 3]** *(se houver)*

## Funcionalidades principais

| Funcionalidade | Web | Mobile |
|---|---|---|
| Login / cadastro (e-mail + senha) | Sim | Sim |
| Listar recursos disponíveis | Sim | Sim |
| Criar solicitação de reserva | Sim | Sim |
| Minhas reservas + cancelar | Sim | Sim |
| Painel admin (aprovar / rejeitar) | Sim | Sim |
| Gerenciar recursos (admin) | Sim | Sim |
| Perfil + logout | Sim | Sim |

## Estrutura do repositório

```
App-react/
  README.md
  RELEASE.md              ← guia de teste, logins e publicação
  supabase/
    schema.sql            ← tabelas + RLS
    seed.sql              ← dados e promoção do admin
  web/                    ← React (Vite)
  mobile/                 ← Expo / React Native
```

## Configuração rápida

1. Crie um projeto gratuito em [https://supabase.com](https://supabase.com).
2. No SQL Editor, execute `supabase/schema.sql` e depois `supabase/seed.sql` (após criar os usuários de teste — ver [RELEASE.md](RELEASE.md)).
3. Copie a **Project URL** e a **anon public key** (Settings → API).
4. Web:

```bash
cd web
cp .env.example .env
# preencha VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```

5. Mobile:

```bash
cd mobile
cp .env.example .env
# preencha EXPO_PUBLIC_SUPABASE_URL e EXPO_PUBLIC_SUPABASE_ANON_KEY
npm install
npx expo start
```

## Contas de teste

| Papel | E-mail | Senha |
|---|---|---|
| Admin | `admin@reservafacil.app` | `Admin123!` |
| Usuário | `aluno@reservafacil.app` | `Aluno123!` |

Detalhes de aprovação de login, deploy e geração do **APK** estão em **[RELEASE.md](RELEASE.md)**.

## Scripts úteis

```bash
# Web
cd web && npm run dev
cd web && npm run build

# Mobile
cd mobile && npx expo start
cd mobile && npm run build:apk   # gera APK via EAS (requer login Expo)
```
