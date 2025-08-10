# Usa Node.js 20 para máxima compatibilidad con Vite 7+
FROM node:20-slim

# Directorio de trabajo dentro del contenedor
WORKDIR /app

# Copia los archivos de dependencias (incluyendo el package-lock.json si existe)
COPY package.json package-lock.json* ./

# Instala TODAS las dependencias, incluidas las de desarrollo (como vite)
RUN npm install --legacy-peer-deps \
    --fetch-retries=5 \
    --fetch-retry-mintimeout=20000 \
    --fetch-retry-maxtimeout=120000

# Copia el resto del código del frontend al contenedor
COPY . .

# (Opcional, para depuración: muestra la versión de vite instalada)
RUN npx vite --version

# Expone el puerto por defecto de Vite (5173)
EXPOSE 5173

# Comando de inicio para entorno de desarrollo
CMD ["npm", "run", "dev"]
