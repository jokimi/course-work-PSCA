const authService = require('../services/authService');
const cookieConfig = require('../configs/cookieconfig.json');
const tokenService = require('../services/tokenService');
const {compare} = require("bcryptjs");
const Users = require('../models').users;
const { sequelize } = require('../models'); // Или ваш путь к файлу с моделями
const { QueryTypes } = require('sequelize');
const { Token } = require('../models');

async function getLogin(req, res, next) {
    try {
        res.render('login', {
            title: 'Login',
            isNoHeaderPage: true,
            username: res.locals.username,
            isGuest: res.locals.isGuest
        });
    } catch (e) {
        next(e);
    }
}

async function getRegister(req, res, next) {
    try {
        res.render('register', { title: 'Register', isNoHeaderPage: true  });
    }
    catch (e) {
        next(e);
    }
}

async function getForgotPassword(req, res, next) {
    try {
        res.render('forgotPassword', { title: 'Восстановление пароля', isNoHeaderPage: true  });
    }
    catch (e) {
        next(e);
    }
}

async function getAccount(req, res, next) {
    try {
        res.render('account', {
            title: 'Account',
            username: req.user?.login || 'guest',
            isGuest: !req.user || req.user.login === 'guest'
        });
    } catch (e) {
        next(e);
    }
}

async function getUsername(req, res, next) {
    try {
        if (!req.user) {
            return res.json({
                username: 'guest',
                isGuest: true
            });
        }

        // Добавляем новый accessToken, если он был обновлён
        const responseData = {
            username: req.user.login,
            isGuest: false,
            userid: req.user.userid
        };

        if (res.locals.newAccessToken) {
            responseData.newAccessToken = res.locals.newAccessToken;
        }

        return res.json(responseData);
    } catch (e) {
        next(e);
    }
}

async function getUser(req, res, next) {
    try {
        let { login, email, isgranted } = req.user;
        return res.json({ login, email, isgranted });
    }
    catch (e) {
        next(e);
    }
}

async function login(req, res) {
    try {
        const { email, password } = req.body;
        const user = await Users.findOne({
            where: { email },
            attributes: ['userid', 'login', 'email', 'password', 'isgranted']
        });

        if (!user) {
            return res.status(401).json({ message: 'Неверные учетные данные' });
        }

        const isPasswordValid = await compare(password, user.password);
        if (!isPasswordValid) {
            return res.status(401).json({ message: 'Неверные учетные данные' });
        }

        const userData = {
            userid: user.userid,
            login: user.login,
            email: user.email,
            isAdmin: user.isgranted === true // Явная проверка
        };

        const tokens = tokenService.generateTokens(userData);
        await tokenService.saveToken(user.userid, tokens.refreshToken);

        res.cookie('refreshToken', tokens.refreshToken, {
            maxAge: 30 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production'
        });

        return res.json({
            accessToken: tokens.accessToken,
            user: userData
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({ message: 'Ошибка сервера' });
    }
}

async function registration(req, res, next) {
    try {
        const { login, email, password } = req.body;
        const userData = await authService.registration(login, email, password);

        await tokenService.saveToken(userData.user.userid, userData.refreshToken);

        res.cookie('refreshToken', userData.refreshToken, {
            maxAge: 30 * 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production'
        });

        return res.status(201).json({
            accessToken: userData.accessToken,
            user: userData.user
        });
    } catch (e) {
        next(e);
    }
}

// В файле authController.js
async function logout(req, res) {
    console.log('refreshToken:', req.cookies.refreshToken); // лог для проверки
    res.clearCookie('refreshToken', {
        httpOnly: true,
        sameSite: 'Lax',
        secure: false // false для localhost, иначе cookie не удалится
    });
    return res.json({ message: 'Logged out successfully' });
}

async function refresh(req, res, next) {
    try {
        const { refreshToken } = req.cookies;
        const userData = await authService.refresh(refreshToken);
        res.cookie('refreshToken', userData.refreshToken, cookieConfig);
        return res.json(userData);
    }
    catch (e) {
        next(e);
    }
}

async function changePassword(req, res, next) {
    try {
        let {login} = req.user;
        let {newPassword} = req.body;
        let result = await authService.changePassword(login, newPassword);
        let message = result? 'Пароль был изменён.' : 'Пароль не был изменён.';
        res.json({message});
    }
    catch (e) {
        next(e);
    }
}

async function sendResetPassword(req, res, next) {
    try {
        await authService.sendResetPassword(req.body.email);
        return res.json({
            message: 'Временный пароль отправлен на вашу почту'
        });
    } catch (e) {
        next(e);
    }
}

async function getAuthStatus(req, res) {
    try {
        if (!req.user || req.user.isGuest) {
            console.log('Returning guest status');  // Логирование
            return res.json({
                isAuthenticated: false,  // Гарантированно false
                username: 'guest',
                isAdmin: false,
                isGuest: true,
                timestamp: new Date().toISOString()
            });
        }

        return res.json({
            isAuthenticated: true,
            username: req.user.login,
            isAdmin: req.user.isAdmin || false,
            isGuest: false,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        console.error('Auth status error:', error);
        return res.json({
            isAuthenticated: false,
            username: 'guest',
            isAdmin: false,
            isGuest: true,
            error: 'check_failed'
        });
    }
}

async function guestLogin(req, res) {
    try {
        const guestUser = {
            login: 'guest',
            userid: null,
            isGuest: true,
            isAdmin: false,
            isAuthenticated: false  // Явное указание
        };

        const tokens = tokenService.generateTokens(guestUser);

        res.cookie('refreshToken', tokens.refreshToken, {
            maxAge: 24 * 60 * 60 * 1000,
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        });

        return res.json({
            accessToken: tokens.accessToken,
            user: guestUser,
            isAuthenticated: false  // Дублируем для клиента
        });
    } catch (error) {
        console.error('Guest login error:', error);
        return res.status(500).json({
            message: 'Ошибка гостевого входа',
            isAuthenticated: false
        });
    }
}

module.exports = {
    registration,
    login,
    logout,
    refresh,
    changePassword,
    sendResetPassword,
    getLogin,
    getRegister,
    getAccount,
    getUsername,
    getUser,
    getForgotPassword,
    getAuthStatus,
    guestLogin
};