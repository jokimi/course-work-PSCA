const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'lizakozeka@gmail.com',
        pass: 'qyiy hkuy pcyy bygs',
    },
});

async function sendTemporaryPasswordEmail(to, login, tempPassword) {
    try {
        const loginLink = 'https://localhost:5000/login';
        await transporter.sendMail({
            from: 'lizakozeka@gmail.com',
            to,
            subject: 'Временный пароль для MealMentor',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="font-family: Montserrat, sans-serif; font-weight: 500;">Восстановление доступа</h2>
                    <p style="font-family: Montserrat, sans-serif; font-weight: 500;">Ваш временный пароль: <code style="font-size: 16px;">${tempPassword}</code></p>
                    <p style="margin-top: 10px; font-family: Montserrat, sans-serif; font-weight: 500;">Используйте его для входа в систему:</p>
                    <a href="${loginLink}" 
                       style="font-family: Montserrat, sans-serif; font-weight: 500; display: inline-block; padding: 10px 20px; background-color: #db6025; color: white; text-decoration: none; border-radius: 20px;">
                        Войти в систему
                    </a>
                    <p style="margin-top: 10px; font-family: Montserrat, sans-serif; font-weight: 500;">
                        После входа рекомендуем сразу сменить пароль в настройках профиля.
                    </p>
                </div>
            `,
        });
        console.log(`Временный пароль отправлен на ${to}`);
    }
    catch (error) {
        console.error('Ошибка при отправке письма:', error);
        throw new Error('Не удалось отправить письмо');
    }
}

module.exports = {
    sendTemporaryPasswordEmail
};