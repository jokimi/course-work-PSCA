const Recipes = require('../models').recipes;
const Categories = require('../models').categories;
const Users = require('../models').users;
const Meals = require('../models').meals;
const Images = require('../models').images;
const { Op } = require("sequelize");
const { NotExistsError } = require('../helpers/errors/customError');
const RecipeIngredients = require('../models').recipeIngredients;

exports.findAll = async () => {
    let all = await Recipes.scope('details').findAll({ where: { isapproved: true } });
    all = all.map(r => r.toJSON());
    return all;
};

exports.findAllNotApproved = async () => {
    let all = await Recipes.scope('details').findAll({ where: { isapproved: false } });
    all = all.map(r => r.toJSON());
    return all;
};

exports.findAllForUser = async (authorid) => {
    let all = await Recipes.scope('details', 'approved').findAll({
        where: {authorid},
    });
    all = all.map(r => r.toJSON());
    return all;
};

exports.findOne = async (recipeid) => {
    let recipe = await Recipes.scope('details', 'full').findOne({
        where: { recipeid },
    });
    return recipe ? recipe.toJSON() : null;
};

exports.search = async (query) => {
    let all = await Recipes.scope('details').findAll({
        where: {
            isapproved: true,
            [Op.or]: [
                { 'title': { [Op.iLike]: `%${query}%` } }
            ]
        },
    });
    all = all.map(r => r.toJSON());
    return all;
}

exports.create = async (data) => {
    const category = await Categories.findOne({ where: { categoryid: data.categoryid } });
    if (!category)
        throw new NotExistsError('categoryid');
    const author = await Users.findOne({ where: { userid: data.authorid } });
    if (!author)
        throw new NotExistsError('authorid');
    const meal = await Meals.findOne({ where: { mealid: data.mealid } });
    if (!meal)
        throw new NotExistsError('mealid');
    const result = await Recipes.create({
        categoryid: category.categoryid,
        authorid: author.userid,
        mealid: meal.mealid,
        datepublished: Date.now(),
        timetocook: data.timetocook,
        instruction: data.instruction,
        title: data.title,
        isapproved: data.isgranted? true : false,
    });
    return {recipe: result, author: author.login};
};

exports.update = async ({recipeid, categoryid, authorid, mealid, timetocook, instruction, title, ingredients}) => {
    // Конвертируем ID в числа
    recipeid = Number(recipeid);
    authorid = Number(authorid);
    categoryid = Number(categoryid);
    mealid = Number(mealid);

    // Проверка существования сущностей
    const [categoryExists, authorExists, mealExists, recipeExists] = await Promise.all([
        Categories.findOne({ where: { categoryid } }),
        Users.findOne({ where: { userid: authorid } }),
        Meals.findOne({ where: { mealid } }),
        Recipes.findOne({ where: { recipeid } })
    ]);

    if (!categoryExists)
        throw new NotExistsError('category');
    if (!authorExists)
        throw new NotExistsError('user (author)');
    if (!mealExists)
        throw new NotExistsError('meal');
    if (!recipeExists)
        throw new NotExistsError('recipe');

    // Обновление рецепта
    const [updCount] = await Recipes.update({
        categoryid,
        authorid,
        mealid,
        timetocook: Number(timetocook),
        instruction,
        title
    }, { where: { recipeid } });

    // Обновляем ингредиенты
    if (ingredients && ingredients.length) {
        await updateRecipeIngredients(recipeid, ingredients);
    }

    return updCount > 0 ? {
        recipeid,
        categoryname: categoryExists.categoryname,
        mealname: mealExists.mealname,
        timetocook,
        instruction,
        title
    } : null;
};

// Добавляем недостающую функцию
async function updateRecipeIngredients(recipeid, ingredients) {
    const currentIngredients = await RecipeIngredients.findAll({
        where: { recipeid }
    });

    // Удаляем отсутствующие ингредиенты
    const toRemove = currentIngredients.filter(ci =>
        !ingredients.some(i => i.ingredientid === ci.ingredientid)
    );
    await Promise.all(toRemove.map(ing => ing.destroy()));

    // Обновляем/добавляем новые
    await Promise.all(ingredients.map(async ({ingredientid, quantity}) => {
        await RecipeIngredients.upsert({ recipeid, ingredientid: Number(ingredientid), quantity: Number(quantity) });
    }));
}

exports.approve = async (recipeid) => {
    const exists = await Recipes.scope('details', 'not-approved').findOne({ where: { recipeid } });
    //const exists = await Recipes.findOne({ where: { id } });
    if (!exists)
        throw new NotExistsError('recipe');
    exists.isapproved = true;
    return await exists.save();
}


exports.delete = async (recipeid) => {
    const exists = await Recipes.findOne({ where: { recipeid } });
    if (!exists)
        throw new NotExistsError('recipe');

    // Удаляем связанные изображения
    await Images.destroy({ where: { recipeid } });

    // Удаляем связанные ингредиенты
    await RecipeIngredients.destroy({ where: { recipeid } });

    // Удаляем рецепт
    const result = await exists.destroy();
    return result ? exists : null;
};