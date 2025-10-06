const tokenService = require('../services/tokenService');

module.exports = async (req, res, next) => {
    try {
        if (req.cookies.refreshToken && req.cookies.refreshToken.includes('guest')) {
            req.user = {
                login: 'guest',
                isGuest: true,
                isAuthenticated: false,  // Явное указание
                isAdmin: false
            };
            return next();
        }

        // Проверка accessToken из заголовка
        const authHeader = req.headers.authorization;
        if (authHeader) {
            const token = authHeader.split(' ')[1];
            const userData = tokenService.validateAccessToken(token);

            if (userData) {
                req.user = {
                    ...userData,
                    isGuest: false
                };
                return next();
            }
        }

        // Проверка refreshToken из куков
        const { refreshToken } = req.cookies;
        if (refreshToken) {
            const userData = tokenService.validateRefreshToken(refreshToken);

            if (userData) {
                req.user = {
                    ...userData,
                    isGuest: false
                };

                // Обновляем токены
                const tokens = tokenService.generateTokens({
                    userid: userData.userid,
                    login: userData.login,
                    email: userData.email,
                    isAdmin: userData.isAdmin
                });

                res.locals.newAccessToken = tokens.accessToken;
                return next();
            }

            // Если refreshToken невалиден - очищаем куки
            res.clearCookie('refreshToken');
        }

        // Если не авторизован
        req.user = null;
        next();
    } catch (error) {
        req.user = {
            isGuest: true,
            isAuthenticated: false  // Гарантированно false
        };
        next();
    }
};