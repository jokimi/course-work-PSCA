const { Joi } = require('express-validation');

const create = {
    params: Joi.object({
        recipeid: Joi.number().required(),
    }),
};

const remove = {
    params: Joi.object({
        recipeid: Joi.number().required(),
    }).options({ convert: true })
};

module.exports = {
    create,
    remove,
};