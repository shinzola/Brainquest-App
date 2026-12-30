# 🧠 BrainQuest

**Plataforma Web Gamificada para Ensino de Lógica de Programação** — projeto de TCC.

Monorepo com:

| Pasta | Stack |
|-------|-------|
| `backend/` | Python 3.11+ · FastAPI · SQLAlchemy 2 · Alembic · MySQL 8 · JWT · bcrypt |
| `frontend/` | React 19 · Vite · Tailwind CSS 4 · React Router · Axios |

> Escopo atual: **RF01 – Cadastro e Autenticação de Usuários** (login, cadastro e dashboard placeholder).

---

## Demonstração online

**https://brainquest-demo.vercel.app** — versão de portfólio, sem login, com pessoas e resultados fictícios.

- Roda só no navegador: a API é simulada em memória (`frontend/src/demo/`) e recarregar a página reinicia os dados.
- Código **Python** (via Pyodide) e **JavaScript** é executado de verdade, isolado em um Web Worker. **Java** e **C** precisam do backend.
- Não substitui o projeto completo (FastAPI + MySQL), que roda com Docker pelas instruções abaixo.

```bash
cd frontend
npm run build:demo   # gera a demonstração em dist/
```

---

## 1. Requisitos

- **Docker** (para rodar frontend + backend no mesmo container, sem MySQL)
- **Python 3.11+**
- **Node.js 18+** (recomendado 20 LTS ou superior) e npm
- **MySQL 8** em execução (apenas para execução local sem Docker)

---

## 2. Execução com Docker (frontend + backend no mesmo container)

Primeira execução (ou quando mudar dependências/Dockerfile):

```bash
docker compose up --build
```

Após isso, para desenvolvimento diário (com atualização automática de código):

```bash
docker compose up
```

Parar e remover container:

```bash
docker compose down
```

Alternativa sem Compose:

```bash
docker build -t brainquest .
docker run --rm -p 5173:5173 -p 8000:8000 --name brainquest-app brainquest
```

Esse fluxo usa MySQL dentro do Docker (servico proprio) com banco `brainquest_db`.

Opcionalmente, crie um `.env` na raiz do projeto para o Docker Compose:

```env
MYSQL_ROOT_PASSWORD=<SUA_SENHA_ROOT_MYSQL>
MYSQL_DATABASE=brainquest_db
MYSQL_USER=bqapp
MYSQL_PASSWORD=bqapp123
```

Se quiser que o container execute as migrations Alembic na inicialização:

```env
RUN_MIGRATIONS=true
```

URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:8000`
- Swagger: `http://localhost:8000/docs`

Para customizar variáveis no container, edite:

- `backend/.env.docker`
- `frontend/.env.docker`

---

## 3. Configuração do banco de dados

Acesse o MySQL (ex.: `mysql -u root -p`) e crie o banco e um usuário para a aplicação:

```sql
CREATE DATABASE brainquest_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'brainquest'@'localhost' IDENTIFIED BY 'sua_senha_aqui';
CREATE USER 'brainquest'@'127.0.0.1' IDENTIFIED BY 'sua_senha_aqui';
GRANT ALL PRIVILEGES ON brainquest_db.* TO 'brainquest'@'localhost';
GRANT ALL PRIVILEGES ON brainquest_db.* TO 'brainquest'@'127.0.0.1';
FLUSH PRIVILEGES;
```

> Você também pode usar o usuário `root`, basta ajustar o `DATABASE_URL`.

---

## 4. Backend (FastAPI)

```bash
cd backend

# 3.1 Ambiente virtual
python -m venv .venv
# Linux/macOS:
source .venv/bin/activate
# Windows (PowerShell):
.venv\Scripts\Activate.ps1

# 3.2 Dependências
pip install -r requirements.txt

# 3.3 Variáveis de ambiente
cp .env.example .env          # no Windows: copy .env.example .env
```

Edite o `backend/.env`:

```env
DATABASE_URL=mysql+pymysql://brainquest:sua_senha_aqui@localhost:3306/brainquest
SECRET_KEY=cole_aqui_uma_chave_aleatoria
JWT_ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
CORS_ORIGINS=http://localhost:5173
```

Para gerar uma `SECRET_KEY` segura:

```bash
python -c "import secrets; print(secrets.token_hex(32))"
```

> Se a senha do MySQL tiver caracteres especiais (`@`, `#`, `:` …), codifique-os na URL (ex.: `@` → `%40`).

```bash
# 3.4 Criar as tabelas (migrações Alembic)
alembic upgrade head

# 3.5 Iniciar a API
uvicorn app.main:app --reload
```

- API: **http://localhost:8000**
- Documentação interativa (Swagger): **http://localhost:8000/docs**

### Endpoints

| Método | Rota | Descrição |
|--------|------|-----------|
| `POST` | `/auth/register` | Cadastra usuário (`username`, `email`, `password`) e retorna JWT |
| `POST` | `/auth/login` | Autentica (`email`, `password`) e retorna JWT |
| `GET`  | `/auth/me` | Dados do usuário autenticado (header `Authorization: Bearer <token>`) |

Resposta de login/cadastro:

```json
{
  "access_token": "eyJhbGciOi...",
  "token_type": "bearer",
  "user": { "id": 1, "username": "dev", "email": "dev@email.com", "created_at": "...", "xp": 0, "level": 1, "streak_days": 0 }
}
```

### Criando novas migrações

Depois de alterar/criar modelos em `app/models/` (e importá-los em `app/models/__init__.py`):

```bash
alembic revision --autogenerate -m "descricao da mudanca"
alembic upgrade head
```

---

## 5. Frontend (React + Vite)

Em outro terminal:

```bash
cd frontend
cp .env.example .env          # no Windows: copy .env.example .env
npm install
npm run dev
```

O `frontend/.env` contém a URL da API:

```env
VITE_API_URL=http://localhost:8000
```

Build de produção: `npm run build` (gera `frontend/dist/`).

---

## 6. URLs padrão

| Serviço | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| Backend (API) | http://localhost:8000 |
| Swagger | http://localhost:8000/docs |

Telas disponíveis: `/login`, `/register` e `/dashboard` (protegida — exige login).

---

## Estrutura do projeto

```
brainquest/
├── backend/
│   ├── alembic/                 # migrações do banco
│   │   └── versions/0001_create_users_table.py
│   ├── app/
│   │   ├── core/
│   │   │   ├── config.py        # leitura do .env
│   │   │   └── security.py      # bcrypt + JWT
│   │   ├── models/user.py       # modelo SQLAlchemy User
│   │   ├── routers/auth.py      # /auth/register, /auth/login, /auth/me
│   │   ├── schemas/user.py      # schemas Pydantic
│   │   ├── database.py          # engine/sessão SQLAlchemy
│   │   └── main.py              # app FastAPI + CORS
│   ├── alembic.ini
│   ├── requirements.txt
│   └── .env.example
├── frontend/
│   ├── src/
│   │   ├── api/client.js        # axios + interceptors JWT
│   │   ├── context/AuthContext.jsx
│   │   ├── components/          # Logo, AuthLayout, InputField, rotas protegidas...
│   │   ├── pages/               # Login, Register, Dashboard
│   │   ├── App.jsx              # rotas
│   │   └── main.jsx
│   ├── vite.config.js
│   └── .env.example
└── README.md
```

## Segurança (RNF03)

- Senhas armazenadas apenas como hash **bcrypt** (com salt).
- Autenticação **JWT** com expiração configurável.
- E-mail e nome de usuário únicos; mensagens de erro de login genéricas (não revelam se o e-mail existe).
- CORS restrito às origens definidas em `CORS_ORIGINS`.
- Arquivos `.env` ignorados pelo Git.

## Solução de problemas

- **`Can't connect to MySQL server`** → verifique se o MySQL está rodando e se o `DATABASE_URL` está correto.
- **`Access denied for user`** → confira usuário/senha e o `GRANT` no banco `brainquest`.
- **Erro de CORS no navegador** → confirme que `CORS_ORIGINS` contém `http://localhost:5173` e reinicie o backend.
- **"Não foi possível conectar ao servidor"** na tela de login → o backend não está rodando ou `VITE_API_URL` está incorreto (reinicie o `npm run dev` após alterar o `.env`).
