const { Joi } = require('express-validation');

const get = {
    params: Joi.object({
        recipeid: Joi.number().required(),
    }),
};

const create = {
    body: Joi.object({
        title: Joi.string().required(),
        categoryid: Joi.number().required(),
        mealid: Joi.number().required(),
        timetocook: Joi.number().required(),
        instruction: Joi.string().required(),
        ingredients: Joi.array().items(
            Joi.object({
                ingredientid: Joi.number().required(),
                quantity: Joi.number().required()
            })
        ).required(),
        imageBase64: Joi.string().dataUri().required(),
        filename: Joi.string().required()
    })
};


const update = {
    body: Joi.object({
        recipeid: Joi.number().required(),
        categoryid: Joi.number().required(),
        authorid: Joi.number().required(),
        mealid: Joi.number().required(),
        timetocook: Joi.number().required(),
        instruction: Joi.string().required(),
        title: Joi.string().required(),
        ingredients: Joi.array().items(
            Joi.object({
                ingredientid: Joi.number().required(),
                quantity: Joi.number().required()
            })
        ).required(),
        imageBase64: Joi.string().dataUri(),
        file: Joi.string()
    }),
};

const remove = {
    params: Joi.object({
        recipeid: Joi.number().required(),
    }),
};

module.exports = {
    get,
    create,
    update,
    remove,
};