# ReservaFácil — Release / Configuração inicial para teste

Versão: **1.0.0**  
Data: **2026-11-16**

Este documento concentra tudo que a banca precisa para configurar, testar e publicar o projeto.

---

## 1. Membros do grupo

1. **[NOME COMPLETO DO MEMBRO 1]**
2. **[NOME COMPLETO DO MEMBRO 2]**
3. **[NOME COMPLETO DO MEMBRO 3]** *(se houver)*

---

## 2. Pré-requisitos

- Node.js 20+ (testado com Node 24)
- Conta gratuita [Supabase](https://supabase.com)
- Conta gratuita [Expo](https://expo.dev) (somente para gerar o APK na nuvem)
- Conta [Vercel](https://vercel.com) (opcional, para publicar a web)

---

## 3. Banco e autenticação (Supabase)

### 3.1 Criar projeto

1. Acesse o Dashboard do Supabase → **New project**
2. Anote:
   - **Project URL** → `https://xxxx.supabase.co`
   - **anon public key** → Settings → API → `anon` `public`

### 3.2 Desativar confirmação de e-mail (facilita os testes)

Authentication → Providers → Email → desmarque **Confirm email** → Save.

### 3.3 Schema

SQL Editor → New query → cole e execute o conteúdo de:

- [`supabase/schema.sql`](supabase/schema.sql)

### 3.4 Usuários de teste (criar no Auth)

Authentication → Users → **Add user** → **Create new user** (marque *Auto Confirm User*):

| Papel | E-mail | Senha |
|---|---|---|
| Administrador | `admin@reservafacil.app` | `Admin123!` |
| Usuário comum | `aluno@reservafacil.app` | `Aluno123!` |

### 3.5 Seeds (recursos + promoção do admin + reservas pendentes)

SQL Editor → execute [`supabase/seed.sql`](supabase/seed.sql).

Isso:

- promove `admin@reservafacil.app` para `role = admin`
- cadastra 5 recursos de exemplo
- cria **2 reservas pendentes** do aluno para o admin aprovar

### 3.6 Variáveis de ambiente

**Web** (`web/.env`):

```env
VITE_SUPABASE_URL=https://SEU_PROJECT_REF.supabase.co
VITE_SUPABASE_ANON_KEY=sua_anon_key_aqui
```

**Mobile** (`mobile/.env`):

```env
EXPO_PUBLIC_SUPABASE_URL=https://SEU_PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sua_anon_key_aqui
```

Opcionalmente, também preencha `extra.supabaseUrl` e `extra.supabaseAnonKey` em `mobile/app.json`.

---

## 4. Como rodar localmente

### Web

```bash
cd web
npm install
npm run dev
```

Abra a URL do Vite (geralmente `http://localhost:5173`).

### Mobile

```bash
cd mobile
npm install
npx expo start
```

- Escaneie o QR Code com o app **Expo Go**, ou
- Pressione `a` para emulador Android.

---

## 5. Roteiro de teste (aprovação de login e fluxo principal)

### 5.1 Usuário comum

1. Entre com `aluno@reservafacil.app` / `Aluno123!`
2. Em **Recursos**, escolha um item e solicite reserva
3. Em **Minhas reservas / Reservas**, confira status **Pendente**
4. Cancele uma reserva ativa (status muda para **Cancelada**)
5. Em **Perfil**, altere o nome e salve

### 5.2 Administrador (aprovações)

1. Saia e entre com `admin@reservafacil.app` / `Admin123!`
2. Abra **Admin**
3. Aprove ou rejeite as reservas pendentes
4. Cadastre um novo recurso e/ou desative um existente
5. Confirme no login do aluno que o status da reserva mudou

### 5.3 Cadastro novo

1. Em **Cadastro**, crie um usuário novo
2. Faça login e crie uma reserva
3. No painel admin, aprove a solicitação

---

## 6. Funcionalidades entregues

### Web (`web/`)

- Login / cadastro
- Listagem de recursos ativos
- Modal de criação de reserva
- Listagem das reservas do usuário + cancelamento
- Painel admin (aprovar/rejeitar + CRUD leve de recursos)
- Perfil

### Mobile (`mobile/`)

- Mesmas funcionalidades com navegação por abas
- Persistência de sessão via AsyncStorage
- Configuração EAS para gerar APK (`eas.json` profile `preview`)

---

## 7. Publicação da versão Web (Vercel)

```bash
cd web
npm i -g vercel
vercel
```

No painel da Vercel, configure as mesmas variáveis:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

O arquivo `web/vercel.json` já trata o roteamento SPA.

No Supabase → Authentication → URL Configuration, adicione a URL publicada em **Site URL** / **Redirect URLs**.

---

## 8. APK do projeto Mobile (Expo EAS)

Arquivos já preparados:

- [`mobile/eas.json`](mobile/eas.json) — profile `preview` gera **APK**
- [`mobile/app.json`](mobile/app.json) — `android.package = app.reservafacil.mobile`

### Passo a passo

```bash
cd mobile
npm install -g eas-cli
npx eas login
npx eas init          # gera/atualiza projectId em app.json
npx eas build -p android --profile preview
```

Ao finalizar, o Expo fornece um **link para download do APK**.  
Baixe o arquivo e anexe à entrega (ou coloque em `mobile/dist/reservafacil-preview.apk`).

Instalação no Android: habilite “fontes desconhecidas” e abra o APK.

> Observação: o build na nuvem exige conta Expo e alguns minutos. O código-fonte mobile já está 100% funcional via Expo Go mesmo antes do APK.

---

## 9. Checklist de entrega acadêmica

- [x] Código-fonte Web (React)
- [x] Código-fonte Mobile (React Native / Expo)
- [x] Banco real (Supabase PostgreSQL) + Auth + RLS
- [x] Release com logins de teste e fluxo de aprovação
- [x] Configuração EAS para APK
- [ ] Nomes completos dos membros preenchidos neste arquivo e no README
- [ ] APK gerado e anexado após `eas build` (conta Expo do grupo)

---

## 10. Problemas comuns

| Sintoma | Solução |
|---|---|
| “Invalid API key” / client vazio | Confira `.env` e reinicie `npm run dev` / `expo start` |
| Login ok, mas perfil/role vazios | Rode `schema.sql` (trigger de profile) e `seed.sql` |
| Admin não vê menu Admin | Confirme `profiles.role = 'admin'` para o usuário |
| Cadastro pede confirmação de e-mail | Desative Confirm email no Auth do Supabase |
| Reserva não aparece no admin | Usuário precisa estar autenticado; status deve ser `pending` |
