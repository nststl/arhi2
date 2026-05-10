const { Pool } = require('pg');
const nodemailer = require('nodemailer');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME
});

class RegistrationFacade {
    static async registerUser(name, email, password) {
        // 1) Валідація на наявність помилок
        if (!name || !email || !password) {
            throw new Error('Усі поля є обов\'язковими');
        }
        if (!email.includes('@')) {
            throw new Error('Невірний формат електронної пошти');
        }

        // 2) Збереження в базу даних
        const userQuery = `INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id, name, email`;
        // У реальному проєкті пароль обов'язково хешується (наприклад, через bcrypt)!
        const dbResult = await pool.query(userQuery, [name, email, password]);
        const user = dbResult.rows[0];

        // 3) Відправка листа
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: user.email,
            subject: 'Підтвердження реєстрації - BikeShop',
            text: `Вітаємо, ${user.name}! Ваша реєстрація на сайті BikeShop успішно завершена.`
        };

        await transporter.sendMail(mailOptions);

        return user;
    }
}

module.exports = { RegistrationFacade, pool };