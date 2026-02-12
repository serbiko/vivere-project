# 🎉 Vivere Entretenimentos

Sistema de gerenciamento de eventos com NestJS, Prisma, PostgreSQL e React.

## 📁 Estrutura do Projeto

```
vivere-project/
├── docker-compose.yml      # Orquestração dos containers
├── backend/                # API NestJS
│   ├── Dockerfile
│   ├── prisma/
│   │   └── schema.prisma   # Modelos do banco de dados
│   └── src/
│       ├── main.ts
│       ├── app.module.ts
│       ├── prisma/         # Módulo Prisma
│       └── eventos/        # Módulo de Eventos
└── frontend/               # React App
    ├── Dockerfile
    └── src/
```

## 🚀 Como Executar

### Pré-requisitos
- Docker e Docker Compose instalados
- Node.js 20+ (para desenvolvimento local)

### 1️⃣ Subir todos os serviços com Docker

```bash
# Na pasta raiz do projeto
cd vivere-project

# Subir todos os containers (postgres, backend, frontend)
docker-compose up -d

# Ver logs
docker-compose logs -f
```

### 2️⃣ Executar as migrations do Prisma

```bash
# Acessar o container do backend
docker-compose exec backend sh

# Dentro do container, rodar a migration
npx prisma migrate dev --name init

# Gerar o Prisma Client
npx prisma generate

# Sair do container
exit
```

### 3️⃣ Acessar os serviços

- **Frontend**: http://localhost:3001
- **Backend API**: http://localhost:3000/api
- **Swagger (Documentação)**: http://localhost:3000/api/docs
- **PostgreSQL**: localhost:5432

## 📝 Comandos Úteis

### Docker

```bash
# Subir serviços
docker-compose up -d

# Parar serviços
docker-compose down

# Rebuild após mudanças no Dockerfile
docker-compose up -d --build

# Ver logs do backend
docker-compose logs -f backend

# Acessar shell do container
docker-compose exec backend sh
docker-compose exec postgres psql -U vivere_user -d vivere_db
```

### Prisma (dentro do container backend)

```bash
# Criar nova migration
npx prisma migrate dev --name nome_da_migration

# Aplicar migrations em produção
npx prisma migrate deploy

# Abrir Prisma Studio (visualizador do banco)
npx prisma studio

# Resetar banco de dados
npx prisma migrate reset

# Gerar Prisma Client
npx prisma generate
```

### Desenvolvimento Local (sem Docker)

```bash
# Backend
cd backend
npm install
cp .env.example .env  # Configure a DATABASE_URL
npx prisma generate
npx prisma migrate dev
npm run start:dev

# Frontend
cd frontend
npm install
npm start
```

## 🔌 Endpoints da API

### Eventos

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/api/eventos` | Lista todos os eventos |
| GET | `/api/eventos/:id` | Busca evento por ID |
| GET | `/api/eventos/hoje` | Eventos do dia (montagem/evento/desmontagem) |
| GET | `/api/eventos/mes?ano=2024&mes=3` | Eventos do mês |
| POST | `/api/eventos` | Cria novo evento |
| PATCH | `/api/eventos/:id` | Atualiza evento |
| DELETE | `/api/eventos/:id` | Remove evento |

### Exemplo de Requisição

```bash
# Criar evento
curl -X POST http://localhost:3000/api/eventos \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "Festa de Aniversário",
    "dataEvento": "2024-03-15T18:00:00.000Z",
    "dataMontagem": "2024-03-15T10:00:00.000Z",
    "dataDesmontagem": "2024-03-16T08:00:00.000Z"
  }'
```

## 🗄️ Banco de Dados

### Credenciais (desenvolvimento)

- **Host**: localhost (ou `postgres` dentro do Docker)
- **Porta**: 5432
- **Usuário**: vivere_user
- **Senha**: vivere_secret_2024
- **Database**: vivere_db

### Acessar PostgreSQL

```bash
# Via Docker
docker-compose exec postgres psql -U vivere_user -d vivere_db

# Comandos SQL úteis
\dt                    # Listar tabelas
\d eventos             # Descrever tabela eventos
SELECT * FROM eventos; # Listar eventos
```

## 🛠️ Tecnologias

- **Backend**: NestJS, TypeScript, Prisma ORM
- **Frontend**: React, React Router
- **Banco de Dados**: PostgreSQL 15
- **Containers**: Docker, Docker Compose
- **Documentação**: Swagger/OpenAPI

## ⚠️ Troubleshooting

### Erro de conexão com o banco
```bash
# Verificar se o postgres está rodando
docker-compose ps

# Ver logs do postgres
docker-compose logs postgres

# Reiniciar o banco
docker-compose restart postgres
```

### Prisma não encontra o banco
```bash
# Garantir que o backend está usando a URL correta
docker-compose exec backend printenv DATABASE_URL

# Recriar o Prisma Client
docker-compose exec backend npx prisma generate
```

### Limpar tudo e recomeçar
```bash
docker-compose down -v  # Remove volumes também
docker-compose up -d --build
docker-compose exec backend npx prisma migrate dev
```
