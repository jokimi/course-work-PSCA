const jwt = require('jsonwebtoken');
const tokens = require('../models').tokens;

class TokenService {
    generateTokens(payload) {
        const accessToken = jwt.sign(payload, process.env.JWT_ACCESS_SECRET || 'JOKIMI_ACCESS', {
            expiresIn: '30m'
        });
        const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_SECRET || 'JOKIMI_REFRESH', {
            expiresIn: '30d'
        });
        return {
            accessToken,
            refreshToken
        };
    }

    validateAccessToken(token) {
        try {
            const data = jwt.verify(token, process.env.JWT_ACCESS_SECRET || 'JOKIMI_ACCESS');
            return {
                ...data,
                isAdmin: data.isAdmin === true
            };
        } catch (e) {
            return null;
        }
    }

    validateRefreshToken(token) {
        try {
            const data = jwt.verify(token, 'JOKIMI_REFRESH');
            return {
                ...data,
                isAdmin: data.isAdmin || false // Гарантируем false для гостей
            };
        } catch (e) {
            return null;
        }
    }

    async saveToken(userId, refreshToken) {
        await tokens.destroy({ where: { userid: userId } });

        // Создаем новую запись
        return tokens.create({
            userid: userId,
            refreshtoken: refreshToken
        });
    }

    async findToken(refreshToken) {
        return await tokens.findOne({
            where: { refreshtoken: refreshToken }
        });
    }

    async validateToken(token) {
        try {
            const userData = this.validateAccessToken(token);
            if (!userData) return null;

            // Дополнительная проверка в БД
            const tokenExists = await this.findToken(userData.refreshToken);
            return tokenExists ? userData : null;
        } catch (error) {
            console.error('Token validation error:', error);
            return null;
        }
    }

    async removeToken(refreshToken) {
        console.log('Attempting to delete token:', refreshToken);
        try {
            const result = await tokens.destroy({
                where: { refreshtoken: refreshToken }
            });
            console.log('Delete result:', result);
            return result;
        } catch (error) {
            console.error('Token deletion error:', error);
            throw error;
        }
    }

    async removeAllUserTokens(userId) {
        try {
            const result = await this.tokens.destroy({
                where: { userid: userId },
                force: true,
                truncate: true // Полная очистка всех записей
            });
            console.log(`All tokens deleted for user ${userId}: ${result}`);
            return result;
        } catch (error) {
            console.error('Token cleanup error:', error);
            throw error;
        }
    }
}

module.exports = new TokenService();