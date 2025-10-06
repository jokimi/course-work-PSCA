const Recipes = require('../models').recipes;
const Images = require('../models').images;
const { NotExistsError } = require('../helpers/errors/customError');

exports.findAllForRecipe = async (recipeid) => {
    const all = await Images.findAll({
        where: { recipeid },
        raw: true,
        nest: true,
    });
    return all;
};

exports.create = async ({recipeid, uri, description}) => {
    const recipe = await Recipes.findOne({ where: { recipeid } });
    if (!recipe)
        throw new NotExistsError('recipe');
    const result = await Images.create({
        recipeid: recipe.recipeid,
        uri: uri,
        description: description,
    });
    return result;
};

exports.update = async ({recipeid, file, description}) => {
    let recipe;
    if (recipeid) {
        recipe = await Recipes.findOne({ where: { recipeid: recipeid } });
        if (!recipe)
            throw new NotExistsError('recipe');
    }
    const upd = await Images.update({
        uri: file,
        description: description,
    }, { where: { recipeid } });
    return upd ? 1 : null;
};

exports.delete = async (imageid) => {
    const exists = await Images.findOne({ where: { imageid } });
    if (!exists)
        throw new NotExistsError('image');
    const result = await exists.destroy();
    return result ? exists : null;
};

async function renderRecipeEdit(req, res, next) {
    try {
        const { recipeid } = req.params;

        const recipe = await Recipes.findOne({
            where: { recipeid },
            include: [{ model: Images, as: 'images' }]
        });

        if (!recipe)
            throw new NotExistsError('recipe');

        // Получаем имя первого изображения, если оно есть
        const imageFileName = recipe.images?.[0]?.uri?.split('/').pop() || 'Файл не выбран';

        res.render('edit-recipe', {
            title: 'Редактировать рецепт',
            recipe,
            imageFileName,
            categories: await getCategories(),
            meals: await getMeals(),
            ingredients: await getIngredients()
        });
    } catch (e) {
        next(e);
    }
}