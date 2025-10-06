const { DataTypes } = require('sequelize');
const Categories = require('./categories');
const Images = require('./images');
const Ingredients = require('./ingredients');
const Meals = require('./meals');
const Recipes = require('./recipes');
const Users = require('./users');
const RecipeIngredients = require('./recipeIngredients');
const Cookbooks = require('./saved');
const Tokens = require('./token');

module.exports = function initModels(sequelize) {
    const categories = Categories(sequelize, DataTypes);
    const images = Images(sequelize, DataTypes);
    const ingredients = Ingredients(sequelize, DataTypes);
    const meals = Meals(sequelize, DataTypes);
    const recipes = Recipes(sequelize, DataTypes);
    const users = Users(sequelize, DataTypes);
    const recipeIngredients = RecipeIngredients(sequelize, DataTypes);
    const saved = Cookbooks(sequelize, DataTypes);
    const tokens = Tokens(sequelize, DataTypes);

    recipes.belongsTo(categories, { as: 'category', foreignKey: 'categoryid', onDelete: 'SET NULL' });
    categories.hasMany(recipes, { as: 'recipes', foreignKey: 'categoryid' });

    recipeIngredients.belongsTo(ingredients, { as: 'ingredient', foreignKey: 'ingredientid', onDelete: 'cascade' });
    ingredients.hasMany(recipeIngredients, { as: 'recipe_ingredients', foreignKey: 'ingredientid' });

    recipes.belongsTo(meals, { as: 'meal', foreignKey: 'mealid', onDelete: 'SET NULL' });
    meals.hasMany(recipes, { as: 'recipes', foreignKey: 'mealid' });

    images.belongsTo(recipes, { as: 'recipe', foreignKey: 'recipeid', onDelete: 'cascade' });
    recipes.hasMany(images, { as: 'images', foreignKey: 'recipeid' });

    recipeIngredients.belongsTo(recipes, { as: 'recipe', foreignKey: 'recipeid', onDelete: 'cascade' });
    recipes.hasMany(recipeIngredients, { as: 'recipe_ingredients', foreignKey: 'recipeid' });

    recipes.belongsTo(users, { as: 'author', foreignKey: 'authorid', onDelete: 'cascade' });
    users.hasMany(recipes, { as: 'recipes', foreignKey: 'authorid' });

    saved.belongsTo(users, { as: 'user', foreignKey: 'userid', onDelete: 'cascade' });
    users.hasMany(saved, { as: 'saved', foreignKey: 'userid' });

    saved.belongsTo(recipes, { as: "recipe", foreignKey: "recipeid", onDelete: 'cascade' });
    recipes.hasMany(saved, { as: "saved", foreignKey: 'recipeid' });

    tokens.belongsTo(users, { as: "token", foreignKey: 'userid', onDelete: 'CASCADE' });
    users.hasOne(tokens, { as: "token", foreignKey: 'userid' });

    recipes.addScope("approved", {
        where: { isapproved: true },
    });

    recipes.addScope("not-approved", {
        where: { isapproved: false },
    });

    recipes.addScope("full", {
        attributes: [ "recipeid", "datepublished", "timetocook", "title", "instruction" ],
    });

    recipes.addScope("details", {
        nest: true,
        attributes: [ "recipeid", "datepublished", "timetocook", "title", "instruction" ],
        include: [ {
            model: users,
            required: true,
            as: "author",
            attributes: [ "login", "userid" ],
        }, {
            model: meals,
            required: true,
            as: "meal",
        }, {
            model: categories,
            required: true,
            as: "category",
        }, {
            model: images,
            as: "images",
            attributes: [ "uri", "description" ],
        }, {
            model: recipeIngredients,
            as: "recipe_ingredients",
            include: [
                {
                    model: ingredients,
                    as: "ingredient",
                },
            ],
        },
        ],
        order: [
            ['datepublished', 'DESC'],
        ]
    });

    return {
        categories,
        images,
        ingredients,
        meals,
        recipes,
        users,
        recipeIngredients,
        saved,
        tokens
    };
};