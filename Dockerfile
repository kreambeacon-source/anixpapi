# Written by blitz.cloud for this project. It is yours now: blitz.cloud
# builds from it as it is, and you can change it like any other file.
FROM node:22-bookworm-slim

WORKDIR /app

COPY package.json ./

RUN npm install --omit=dev

RUN npx playwright install --with-deps chromium

COPY index.js ./

ENV PORT=8080
ENV NODE_ENV=production
EXPOSE 8080

RUN mkdir -p /home/node/.cache && chown -R 1000:1000 /home/node /app
ENV HOME=/home/node

USER node

CMD ["node", "index.js"]
