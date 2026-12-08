FROM node:22-alpine as build

RUN addgroup -S frontendGroup && adduser -S frontendUser -G frontendGroup
USER frontendUser 

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

RUN npm run build

FROM nginx:1.21-alpine

COPY ./nginx/default.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
