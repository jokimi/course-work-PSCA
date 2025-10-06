const bcrypt = require('bcryptjs');
const generator = require('generate-password');
const Users = require('../models').users;
const mailService = require('./mailService');
const tokenService = require('./tokenService')
const {
    AlreadyExistsError,
    NotExistsError,
    UnauthorizedError,
    WrongPasswordError
} = require('../helpers/errors/customError');
const {
    generateTokens,
    saveToken,
    findToken,
    removeToken,
    validateRefreshToken,
} = require('./tokenService');

async function findUserById(userid) {
    const findById = await Users.findByPk(userid);
    return findById;
}

async function registration(login, email, password) {
    const findByEmail = await Users.findOne({ where: { email } });
    if (findByEmail) {
        throw new AlreadyExistsError('email');
    }
    const findByLogin = await Users.findOne({ where: { login } });
    if (findByLogin) {
        throw new AlreadyExistsError('login');
    }
    const hashPassword = await bcrypt.hash(password, 3);
    const newUser = await Users.create({
        email,
        login,
        password: hashPassword
    });
    const user = {
        userid: newUser.userid,
        login: newUser.login,
        email: newUser.email
    };
    const tokens = generateTokens(user);
    //await saveToken(user.userid, tokens.refreshToken);
    return { ...tokens, user };
}

async function login(email, password) {
    const user = await Users.findOne({ where: { email } });

    if (!user) {
        throw new Error('Пользователь не найден');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
        throw new Error('Неверный пароль');
    }

    const userDto = {
        login: user.login,
        email: user.email,
        userid: user.userid,
        isAdmin: user.isgranted || false
    };

    const tokens = tokenService.generateTokens(userDto);

    return {
        ...tokens,
        user: userDto
    };
}

async function logout(refreshToken) {
    const token = await removeToken(refreshToken);
    return true;
}

async function refresh(refreshToken) {
    if (!refreshToken) {
        throw new UnauthorizedError();
    }
    const userData = validateRefreshToken(refreshToken);
    const tokenFromDb = await findToken(refreshToken);
    if (!userData || !tokenFromDb) {
        throw new UnauthorizedError();
    }
    const findUser = await Users.findByPk(userData.userid);
    const user = {
        userid: findUser.userid,
        login: findUser.login,
        email: findUser.email,
        isgranted: findUser.isgranted,
    };
    const tokens = generateTokens(user);
    //await saveToken(user.userid, tokens.refreshToken);
    return { ...tokens, user };
}

async function sendResetPassword(email) {
    const findUser = await Users.findOne({ where: { email } });
    if (!findUser) {
        throw new NotExistsError('user (by email)');
    }

    // Генерируем временный пароль
    const tempPassword = generator.generate({
        length: 10,
        numbers: true,
        uppercase: true,
        symbols: false,
        excludeSimilarCharacters: true
    });

    // Хешируем и сохраняем как основной пароль
    const hashPassword = await bcrypt.hash(tempPassword, 3);
    await Users.update({
        password: hashPassword
    }, { where: { email } });
    await mailService.sendTemporaryPasswordEmail(
        email,
        findUser.login,
        tempPassword
    );
}

async function changePassword(login, newPassword) {
    const findUser = await Users.findOne({ where: { login } });
    if (!findUser) {
        throw new NotExistsError('user (by login)');
    }
    const hashPassword = await bcrypt.hash(newPassword, 3);
    findUser.password = hashPassword;
    await findUser.save();
    return true;
}

module.exports = {
    registration,
    login,
    logout,
    refresh,
    changePassword,
    sendResetPassword,
    findUserById
}