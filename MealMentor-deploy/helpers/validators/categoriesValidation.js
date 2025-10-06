const { Joi } = require('express-validation');

const create = {
    body: Joi.object({
        categoryname: Joi.string().required(),
    }),
};

const get = {
    params: Joi.object({
        categoryid: Joi.number().required(),
    }),
};

const update = {
    body: Joi.object({
        categoryid: Joi.number().required(),
        categoryname: Joi.string(),
    }),
};

const remove = {
    params: Joi.object({
        categoryid: Joi.number().required(),
    }).options({ convert: true }),
};

module.exports = {
    get,
    create,
    update,
    remove,
};