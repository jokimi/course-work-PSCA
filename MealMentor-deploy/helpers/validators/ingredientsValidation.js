const { Joi } = require('express-validation');

const create = {
    body: Joi.object({
        ingredientname: Joi.string().required(),
        measurement: Joi.string(),
        density: Joi.string(),
        pieceweight: Joi.string(),
        ingredienttype: Joi.string()
    }),
};

const get = {
    params: Joi.object({
        ingredientid: Joi.number().required(),
    }),
};

const update = {
    body: Joi.object({
        ingredientid: Joi.number().required(),
        ingredientname: Joi.string(),
        measurement: Joi.string(),
        density: Joi.string(),
        pieceweight: Joi.string(),
        ingredienttype: Joi.string()
    }),
};

const remove = {
    params: Joi.object({
        ingredientid: Joi.number().required(),
    }).options({ convert: true }),
};

module.exports = {
    create,
    update,
    remove,
    get,
};