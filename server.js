const express = require('express');
const app = express();
require('dotenv').config();
const controller = require('./controllers/MainController');

// Налаштування Express
app.set('view engine', 'ejs');
app.use(express.urlencoded({ extended: true })); // Для обробки даних з форм
app.use(express.json());

// Routes (Маршрутизація)
app.get('/', controller.renderIndex);
app.get('/register', controller.renderRegister);
app.post('/register', controller.handleRegistration);
app.get('/order', controller.renderOrder);
app.post('/order', controller.handleOrder);
app.get('/profile', controller.renderProfile);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Сервер запущено на http://localhost:${PORT}`);
});