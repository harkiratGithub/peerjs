# Name the node stage "build"
FROM node:12.18.2
# AS build
# Set working directory
WORKDIR /app

COPY . .

RUN npm install

#RUN npm run build

CMD ["npm", "run", "start"]

#ENTRYPOINT [ "/bin/sh", "/app/script.sh" ]

