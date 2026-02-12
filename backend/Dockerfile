# Dockerfile para NestJS Backend
FROM node:20-alpine

WORKDIR /app

# Instalar dependências do sistema necessárias para o Prisma
RUN apk add --no-cache openssl

# Copiar arquivos de dependências PRIMEIRO
COPY package.json ./
COPY package-lock.json* ./

# Instalar dependências
RUN npm install

# Copiar arquivos do Prisma
COPY prisma ./prisma/

# Gerar Prisma Client
RUN npx prisma generate

# Copiar resto do código
COPY . .

# Expor porta
EXPOSE 3000

# Comando padrão
CMD ["npm", "run", "start:dev"]
