const Meals = require('../models').meals;
const { AlreadyExistsError, NotExistsError } = require('../helpers/errors/customError');

exports.findAll = async () => {
    const all = await Meals.findAll({
        raw: true,
        nest: true,
    });
    return (all);
};

exports.findOne = async (mealid) => {
    const all = await Meals.findByPk(mealid);
    return all;
};

exports.create = async (mealname) => {
    const exists = await Meals.findOne({ where: { mealname } });
    if (exists)
        throw new AlreadyExistsError('meal');
    const result = await Meals.create({ mealname });
    return result;
};

exports.update = async (data) => {
    const { mealid, mealname } = data;
    const exists = await Meals.findOne({ where: { mealid } });
    if (!exists)
        throw new NotExistsError('meal');
    const duplicateName = await Meals.findOne({ where: { mealname } });
    if (duplicateName && duplicateName.mealid != mealid) {
        throw new AlreadyExistsError('meal');
    }
    const upd = await Meals.update({ mealname }, { where: { mealid } });
    return upd ? data : null;
};

exports.delete = async (mealid) => {
    const exists = await Meals.findOne({ where: { mealid } });
    if (!exists)
        throw new NotExistsError('meal');
    const result = await exists.destroy();
    return result ? exists : null;
};