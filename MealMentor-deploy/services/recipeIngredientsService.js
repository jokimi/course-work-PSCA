const Ingredients = require('../models').ingredients;
const Recipes = require('../models').recipes;
const RecipeIngredients = require('../models').recipeIngredients;
const { NotExistsError } = require('../helpers/errors/customError');

exports.findAllForRecipe = async (recipeid) => {
    const all = await RecipeIngredients.findAll({
        where: { recipeid },
        raw: true,
        nest: true,
    });
    return all;
};

exports.findByIdForRecipe = async ({ recipeid, ingredientid }) => {
    const record = await RecipeIngredients.findOne({
        where: { recipeid, ingredientid },
        raw: true,
        nest: true,
    });
    return record;
};

exports.deleteAllForRecipe = async (recipeid) => {
    await RecipeIngredients.destroy({
        where: { recipeid }
    });
};

exports.create = async ({ recipeid, ingredientid, quantity }) => {
    const recipe = await Recipes.findOne({ where: { recipeid } });
    if (!recipe)
        throw new NotExistsError('recipe');
    const ingredient = await Ingredients.findOne({ where: { ingredientid } });
    if (!ingredient)
        throw new NotExistsError('ingredient');
    const result = await RecipeIngredients.create({
        recipeid: recipe.recipeid,
        ingredientid: ingredient.ingredientid,
        quantity,
    });
    return result;
};

exports.update = async ({ recipeid, ingredientid, quantity }) => {
    const exists = await RecipeIngredients.findOne({
        where: { recipeid, ingredientid },
    });
    if (!exists)
        throw new NotExistsError('recipe ingredient');
    const updated = await RecipeIngredients.update(
        {
            quantity: quantity ?? exists.quantity,
        },
        {
            where: { recipeid, ingredientid },
        }
    );
    return updated;
};

exports.delete = async ({ recipeid, ingredientid }) => {
    const exists = await RecipeIngredients.findOne({ where: { recipeid, ingredientid } });
    if (!exists)
        throw new NotExistsError('recipe ingredients record');
    const result = await exists.destroy();
    return result ? exists : null;
};