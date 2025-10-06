const { Token } = require('../models');
const {Op} = require("sequelize");

module.exports = async (req, res, next) => {
    // Очищаем просроченные токены при каждом запросе
    try {
        await Token.destroy({
            where: {
                updatedAt: {
                    [Op.lt]: new Date(Date.now() - 60 * 60 * 1000) // 30 дней
                }
            }
        });
    } catch (error) {
        console.error('Token cleanup error:', error);
    }
    next();
};