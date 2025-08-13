FROM node:22-alpine AS development

WORKDIR /app

COPY package*.json ./

RUN apk add --update python3 make g++ && rm -rf /var/cache/apk/*

RUN npm install

COPY . .

RUN npm run build

FROM node:22-alpine AS production

ARG NODE_ENV=production
ENV NODE_ENV=${NODE_ENV}

WORKDIR /app

COPY package*.json ./

RUN apk add --update python3 make g++ && rm -rf /var/cache/apk/*

# Instalar solo dependencias de producción y omitir scripts
RUN npm install --omit=dev --ignore-scripts

COPY --from=development /app/dist ./dist

CMD ["node", "dist/main"]
