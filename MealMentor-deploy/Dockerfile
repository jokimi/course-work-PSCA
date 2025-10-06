# Используем официальный образ Node.js
FROM node:18-alpine

# Создаем рабочую директорию
WORKDIR /mm

COPY helpers/cert/MealMentor.crt /mm/cert.crt
COPY helpers/cert/MealMentor.key /mm/cert.key

# Копируем package.json и package-lock.json
COPY package*.json ./

# Устанавливаем зависимости
RUN npm install

# Копируем все файлы проекта
COPY . .

COPY views/ ./views
COPY public/images/ /mm/public/images/

# Указываем порт (должен совпадать с тем, что в bin/www)
EXPOSE 5000

# Команда запуска
CMD ["node", "bin/www"]