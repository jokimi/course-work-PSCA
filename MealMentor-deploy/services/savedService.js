const Recipes = require('../models').recipes;
const Users = require('../models').users;
const SavedService = require('../models').saved;
const { AlreadyExistsError, NotExistsError } = require('../helpers/errors/customError');

exports.findAllForUser = async (userid) => {
    const all = await SavedService.findAll({
        where: { userid },
        include: [{
            model: Recipes.scope('details'),
            as: "recipe",
        }
        ],
        nest: true,
    });
    return all;
};

exports.create = async (data) => {
    const { recipeid, userid } = data;
    const saved = await SavedService.findOne({ where: { userid, recipeid } });
    if (saved)
        throw new AlreadyExistsError('saved');
    const recipe = await Recipes.findOne({ where: { recipeid: recipeid } });
    if (!recipe)
        throw new NotExistsError('recipe');
    const user = await Users.findOne({ where: { userid: userid } });
    if (!user)
        throw new NotExistsError('user');
    const result = await SavedService.create({
        userid: user.userid,
        recipeid: recipe.recipeid,
    });
    return result;
};

exports.delete = async (recipeid, userid) => {
    const exists = await SavedService.findOne({ where: { recipeid, userid } });
    if (!exists)
        throw new NotExistsError('saved record');
    const result = await exists.destroy();
    return result ? exists : null;
};