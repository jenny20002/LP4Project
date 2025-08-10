# Usa la versión LTS de Node.js en una imagen liviana
FROM node:18-alpine

# Establece el directorio de trabajo
WORKDIR /app

# Copia los archivos necesarios para instalar dependencias
COPY package*.json ./

# Instala TODAS las dependencias, incluyendo las de desarrollo (nodemon)
RUN npm install --legacy-peer-deps --fetch-retries=5 --fetch-retry-mintimeout=20000 --fetch-retry-maxtimeout=120000

# Copia el resto del código de tu backend
COPY . .

# Expone el puerto en el que corre tu API
EXPOSE 5000

# Comando de inicio usando el script de package.json
CMD ["npm", "start"]
