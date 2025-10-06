const recipesService = require('../services/recipesService');
const categoriesService = require('../services/categoriesService');
const mealsService = require('../services/mealsService');
const ingredientsService = require('../services/ingredientsService');
const recipeIngredientsService = require('../services/recipeIngredientsService');
const { NotExistsError, UnauthorizedError } = require('../helpers/errors/customError');
const imagesService = require('../services/imagesService');
const fs = require('fs');
const path = require('path');
const { sequelize } = require('../models');

async function renderAddRecipe(req, res, next) {
    try {
        let categories = await categoriesService.findAll();
        let meals = await mealsService.findAll();
        let ingredients = await ingredientsService.findAll();
        res.render('addRecipe', { title: 'Добавить рецепт', categories, meals, ingredients });
    }
    catch (e) {
        next(e);
    }
}

async function renderRecipeDetails(req, res, next) {
    try {
        const { recipeid } = req.params;
        let recipe = await recipesService.findOne(recipeid);
        if (!recipe)
            throw new NotExistsError('recipe');
        res.render('recipe', { title: recipe.title, recipe: recipe });
    }
    catch (e) {
        next(e);
    }
}

async function renderUserRecipes(req, res, next) {
    try {
        let categories = await categoriesService.findAll();
        let meals = await mealsService.findAll();
        let ingredients = await ingredientsService.findAll();
        res.render('userRecipes', { title: 'Мои рецепты', categories, ingredients, meals });
    }
    catch (e) {
        next(e);
    }
}

async function findAllForUser(req, res, next) {
    try {
        console.log(req.user);
        const all = await recipesService.findAllForUser(req.user.userid);
        return res.json({ recipeList: all });
    }
    catch (e) {
        next(e);
    }
}

async function create(req, res, next) {
    try {
        const { title, categoryid, mealid, timetocook, instruction, imageBase64, filename } = req.body;

        const { recipe, author } = await recipesService.create({
            authorid: req.user.userid,
            isgranted: req.user.isgranted,
            title, categoryid, mealid, timetocook, instruction
        });

        for (const ingredient of req.body.ingredients) {
            const { ingredientid, quantity } = ingredient;
            if (quantity !== 0)
                await recipeIngredientsService.create({ recipeid: recipe.recipeid, ingredientid, quantity });
        }

        if (!imageBase64 || !filename) {
            return res.status(400).json({ error: 'Изображение обязательно' });
        }

        const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
        const buffer = Buffer.from(base64Data, 'base64');
        const filePath = `/mm/public/images/recipes/${filename}`;
        fs.writeFileSync(filePath, buffer);

        const uri = `recipes/${path.basename(filePath)}`;
        await imagesService.create({ recipeid: recipe.recipeid, uri: uri, description: `${filename}` });

        res.json({ recipe, author });
    } catch (e) {
        next(e);
    }
}

async function update(req, res, next) {
    try {
        const { recipeid, authorid, ingredients, ...data } = req.body;

        // Валидация
        if (!recipeid) throw new Error('Необходимо указать recipeid');
        if (req.user.userid != authorid) throw new UnauthorizedError();

        // 1. Сначала УДАЛЯЕМ ВСЕ старые ингредиенты рецепта
        await recipeIngredientsService.deleteAllForRecipe(recipeid);

        // 2. Обновляем основную информацию рецепта
        const updatedRecipe = await recipesService.update({
            recipeid,
            authorid,
            ...data
        });

        // 3. Добавляем новые ингредиенты (только с quantity > 0)
        await Promise.all(
            ingredients
                .filter(ing => ing.quantity > 0)
                .map(ing =>
                    recipeIngredientsService.create({
                        recipeid,
                        ingredientid: ing.ingredientid,
                        quantity: ing.quantity
                    })
                )
        );

        // 4. Обновляем изображение (если есть новое)
        if (req.body.file) {
            await imagesService.update({
                recipeid,
                file: req.body.file,
                description: req.body.description
            });
        }

        return res.json(updatedRecipe);
    } catch (e) {
        next(e);
    }
}

async function remove(req, res, next) {
    try {
        const { recipeid } = req.params;
        const { authorid } = req.body;
        console.log('del', req.body, '');
        if (req.user.userid != authorid && req.user.isgranted === false)
            throw new UnauthorizedError();
        const result = await recipesService.delete(recipeid);
        return res.json(result);
    }
    catch (e) {
        next(e);
    }
}

module.exports = {
    renderAddRecipe,
    renderUserRecipes,
    renderRecipeDetails,
    create,
    update,
    delete: remove,
    findAllForUser,
};