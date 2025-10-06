const { Joi } = require('express-validation');

const create = {
    body: Joi.object({
        mealname: Joi.string().required(),
    }),
};

const get = {
    params: Joi.object({
        mealid: Joi.number().required(),
    }),
};

const update = {
    body: Joi.object({
        mealid: Joi.number().required(),
        mealname: Joi.string(),
    }),
};

const remove = {
    params: Joi.object({
        mealid: Joi.number().required(),
    }).options({ convert: true }),
};

module.exports = {
    create,
    update,
    remove,
    get,
};