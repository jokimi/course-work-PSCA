const recipesService = require('../services/recipesService');
const { NotExistsError } = require('../helpers/errors/customError');

async function getRecipe(req, res, next) {
    try {
        const { recipeid } = req.params;
        let recipe = await recipesService.findOne(recipeid);
        if(!recipe)
            throw new NotExistsError('recipe');
        res.json(recipe);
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

async function getAllRecipesWithFilter(req, res, next) {
    try {
        const filters = req.query;
        //console.log('filters', filters.search);
        let data = filters.search ? await recipesService.search(filters.search) : await recipesService.findAll();
        const recipeList = data.filter(r => {
            let isValid = true;
            for (key in filters) {
                let filterKeysArray = filters[key].split(',');

                if (key === 'category' && filterKeysArray.length) {
                    isValid = isValid && filterKeysArray.includes(r.category.categoryname);
                }

                if (key === 'meal' && filterKeysArray.length) {
                    isValid = isValid && filterKeysArray.includes(r.meal.mealname);
                }

                if (key === 'include' && filterKeysArray.length) {
                    let recipeIngredientNames = r.recipe_ingredients.map(x => x.ingredient.ingredientname);
                    let allFounded = filterKeysArray.every(ai => recipeIngredientNames.includes(ai));
                    isValid = isValid && allFounded;
                }

                if (key === 'exclude' && filterKeysArray.length) {
                    let recipeIngredientNames = r.recipe_ingredients.map(x => x.ingredient.ingredientname);
                    let anyFounded = filterKeysArray.some(ai => recipeIngredientNames.includes(ai));
                    isValid = isValid && !anyFounded;
                }

                console.log('Recipe category:', r.category);
                console.log('Recipe meal:', r.meal);
                console.log('Ingredients:', r.recipe_ingredients.map(x => x.ingredient.ingredientname));
            }
            return isValid;
        });
        res.json({recipeList});
    }
    catch (e) {
        next(e);
    }
}

module.exports = {
    getAllRecipesWithFilter,
    renderRecipeDetails,
    getRecipe,
};