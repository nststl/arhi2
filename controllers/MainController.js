const { RegistrationFacade, pool } = require('../services/RegistrationFacade');
const { Director, validateConfiguratorForm } = require('../models/BikeBuilder');

exports.renderIndex = (req, res) => res.render('index');
exports.renderRegister = (req, res) => res.render('register');
exports.renderOrder = (req, res) => res.render('order');

// НОВИЙ МЕТОД: Обробка сторінки профілю
exports.renderProfile = async (req, res) => {
    try {
        const email = req.query.email; // Беремо email з URL (наприклад, /profile?email=...)

        if (!email) {
            // Якщо email не передано, показуємо просто форму входу (locals.user буде undefined)
            return res.render('profile');
        }

        // Шукаємо користувача
        const userResult = await pool.query('SELECT * FROM users WHERE email = $1', [email]);

        if (userResult.rows.length === 0) {
            return res.render('profile', { error: 'Користувача з таким Email не знайдено. Зареєструйтесь!' });
        }

        const user = userResult.rows[0];

        // Шукаємо всі замовлення цього користувача (від новіших до старіших)
        const ordersResult = await pool.query('SELECT * FROM orders WHERE user_email = $1 ORDER BY created_at DESC', [email]);
        const orders = ordersResult.rows;

        // Рендеримо профіль з даними
        res.render('profile', { user, orders });

    } catch (error) {
        console.error(error);
        res.status(500).send('Помилка сервера при завантаженні профілю');
    }
};

exports.handleRegistration = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        await RegistrationFacade.registerUser(name, email, password);

        // ЗАМІСТЬ success.ejs - відразу перенаправляємо у профіль!
        res.redirect(`/profile?email=${email}`);
    } catch (error) {
        res.render('register', { error: error.message });
    }
};

exports.handleOrder = async (req, res) => {
    try {
        const validationError = validateConfiguratorForm(req.body);
        if (validationError) {
            return res.render('order', { error: validationError });
        }

        const { email } = req.body;
        const director = new Director();
        const bike = director.constructFromConfigurator(req.body);

        await pool.query(
            `INSERT INTO orders (user_email, bike_type, specifications) VALUES ($1, $2, $3)`,
            [email, bike.type, JSON.stringify(bike)]
        );

        res.redirect(`/profile?email=${encodeURIComponent(email)}`);
    } catch (error) {
        console.error(error);
        res.render('order', { error: 'Помилка при оформленні замовлення' });
    }
};