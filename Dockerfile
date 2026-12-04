# ESTÁGIO 1: Dependências de Produção (deps)
FROM node:26-alpine AS deps
WORKDIR /usr/src/app
RUN apk add --no-cache openssl
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ==========================================
# Estágio 2: Build (Compilação do TypeScript)
# ==========================================
FROM node:26-alpine AS builder

WORKDIR /usr/src/app

RUN apk add --no-cache openssl

# Copia os arquivos de dependências
COPY package*.json ./

# Instala todas as dependências (incluindo devDependencies para compilar)
RUN npm ci

# Copia o código-fonte e configurações
COPY tsconfig.json ./
COPY prisma ./prisma
COPY src ./src

#URL Padrão para a geração do Prisma Client
ENV DATABASE_URL="postgresql://manager:password@localhost:5432/manager_db?schema=public"

# Gera client do Prisma
RUN npx prisma generate

# Gera os arquivos compilados em JavaScript na pasta /dist
RUN npm run build

# Copia o JSON gerado pelo swagger-autogen (fica em src/, não em dist/)
RUN cp src/main/config/swagger-output.json dist/src/main/config/swagger-output.json

# ==========================================
# Estágio 3: Runner (Ambiente de Execução)
# ==========================================
FROM node:26-alpine AS runner

WORKDIR /usr/src/app

ENV NODE_ENV=production

RUN apk add --no-cache openssl

# Copia apenas os arquivos de manifesto de pacotes
COPY --chown=node:node package*.json ./


COPY --chown=node:node --from=deps /usr/src/app/node_modules ./node_modules

# Copia a pasta /dist gerada no estágio de build
COPY --chown=node:node --from=builder /usr/src/app/dist ./dist

# Copia o schema do Prisma
COPY --chown=node:node --from=builder /usr/src/app/prisma ./prisma

# Copia o client do Prisma
COPY --chown=node:node --from=builder /usr/src/app/generated ./generated
COPY --chown=node:node --from=builder /usr/src/app/generated ./dist/generated
COPY --chown=node:node --from=builder /usr/src/app/node_modules/.prisma ./node_modules/.prisma

# Ajusta permissões e muda para o usuário não-root nativo da imagem Node
USER node

# Expõe a porta onde o Express escuta
EXPOSE 3333

# Comando para subir o servidor em produção
CMD ["sh", "-c", "npx prisma migrate deploy && node dist/src/main/server.js"]