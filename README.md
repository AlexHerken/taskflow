# TaskFlow — Gerenciador de Tarefas Full Stack

Aplicação full stack de gerenciamento de tarefas com React, Node.js, MySQL e JWT.

---

## 📁 Estrutura do Projeto

```
taskflow/
├── backend/          # API Node.js + Express + Sequelize
└── frontend/         # React + Vite
```

---

## 🗃️ Banco de Dados — MySQL

Crie o banco antes de iniciar o backend:

```sql
CREATE DATABASE taskflow_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

As tabelas são criadas automaticamente pelo Sequelize na primeira execução (`sync: alter`).

### Estrutura das tabelas

**users**
| Coluna      | Tipo         | Descrição              |
|-------------|--------------|------------------------|
| id          | INT PK AI    |                        |
| name        | VARCHAR(100) |                        |
| email       | VARCHAR(150) | UNIQUE                 |
| password    | VARCHAR(255) | bcrypt hash            |
| avatar      | VARCHAR(255) | nome do arquivo        |
| created_at  | DATETIME     |                        |
| updated_at  | DATETIME     |                        |

**tasks**
| Coluna      | Tipo         | Descrição              |
|-------------|--------------|------------------------|
| id          | INT PK AI    |                        |
| title       | VARCHAR(200) |                        |
| description | TEXT         | nullable               |
| status      | ENUM         | pending / in_progress / paused / completed |
| priority    | ENUM         | low / medium / high    |
| time_spent  | INT          | segundos               |
| due_date    | DATE         | nullable               |
| user_id     | INT FK       | → users.id             |
| created_at  | DATETIME     |                        |
| updated_at  | DATETIME     |                        |

---

## ⚙️ Backend — Setup

### 1. Instalar dependências

```bash
cd backend
npm install
```

### 2. Configurar variáveis de ambiente

```bash
cp .env.example .env
```

Edite o `.env`:

```env
PORT=3001
NODE_ENV=development

DB_HOST=localhost
DB_PORT=3306
DB_NAME=taskflow_db
DB_USER=root
DB_PASSWORD=sua_senha_mysql

JWT_SECRET=uma_chave_secreta_muito_longa_e_segura_aqui_32chars
JWT_EXPIRES_IN=7d

UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880
```

### 3. Iniciar

```bash
# Desenvolvimento (com auto-reload)
npm run dev

# Produção
npm start
```

O servidor sobe em: **http://localhost:3001**  
Swagger/Docs em: **http://localhost:3001/api/docs**

---

## 🖥️ Frontend — Setup

### 1. Instalar dependências

```bash
cd frontend
npm install
```

### 2. Iniciar

```bash
npm run dev
```

Acesse: **http://localhost:5173**

> O Vite já faz proxy de `/api` → `http://localhost:3001`, então não precisa configurar CORS separadamente em dev.

---

## 🔐 Endpoints da API

### Autenticação (sem token)
| Método | Rota                  | Descrição           |
|--------|-----------------------|---------------------|
| POST   | /api/auth/register    | Criar conta         |
| POST   | /api/auth/login       | Login               |
| GET    | /api/auth/me          | Dados do usuário    |

### Usuários (requer JWT)
| Método | Rota                  | Descrição           |
|--------|-----------------------|---------------------|
| PUT    | /api/users/profile    | Editar perfil + avatar |

### Tarefas (requer JWT)
| Método | Rota                  | Descrição           |
|--------|-----------------------|---------------------|
| GET    | /api/tasks            | Listar (com filtros)|
| POST   | /api/tasks            | Criar tarefa        |
| PUT    | /api/tasks/:id        | Editar tarefa       |
| PATCH  | /api/tasks/:id/time   | Atualizar timer     |
| DELETE | /api/tasks/:id        | Excluir tarefa      |

### Parâmetros de filtro (GET /api/tasks)
- `status` — pending | in_progress | paused | completed
- `priority` — low | medium | high
- `search` — busca por título e descrição
- `page` — número da página (padrão: 1)
- `limit` — itens por página (padrão: 50)

---

## ✨ Funcionalidades

- ✅ Autenticação JWT (registro, login, logout)
- ✅ Perfil: editar nome, e-mail, senha e foto de avatar
- ✅ CRUD completo de tarefas
- ✅ Status: Pendente → Em andamento → Pausada → Concluída
- ✅ Prioridades: Baixa, Média, Alta
- ✅ Timer por tarefa com persistência no banco
- ✅ Filtros por status e busca textual
- ✅ Documentação Swagger em /api/docs
- ✅ Upload de avatar com validação de tipo/tamanho

---

## 🛠️ Tecnologias

**Backend**
- Node.js + Express
- Sequelize ORM + MySQL2
- JWT (jsonwebtoken)
- bcryptjs (hash de senhas)
- Multer (upload de arquivos)
- Swagger (swagger-jsdoc + swagger-ui-express)
- express-validator

**Frontend**
- React 18 + Vite
- React Router v6
- Axios
- react-hot-toast
- Lucide React (ícones)
- CSS Modules

---

## 🚀 Build para produção

```bash
# Frontend
cd frontend
npm run build
# Arquivos gerados em frontend/dist/

# Backend — servir o build do frontend
# Copie o conteúdo de frontend/dist/ para backend/public/
# e adicione no server.js:
# app.use(express.static(path.join(__dirname, '../public')))
```
