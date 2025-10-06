const Ingredients = require('../models').ingredients;
const { AlreadyExistsError, NotExistsError } = require('../helpers/errors/customError');

exports.findAll = async () => {
    const all = await Ingredients.findAll({
        raw: true,
        nest: true,
    });
    return all;
};

exports.findOne = async (ingredientid) => {
    const all = await Ingredients.findByPk(ingredientid);
    return all;
};

exports.create = async (ingredientname, measurement, density, pieceweight, ingredienttype) => {
    const exists = await Ingredients.findOne({ where: { ingredientname } });
    if (exists)
        throw new AlreadyExistsError('ingredient (name)');
    const data = await Ingredients.create({
        ingredientname,
        measurement,
        density,
        pieceweight,
        ingredienttype
    });
    return data;
};

exports.update = async (data) => {
    const { ingredientid, ingredientname, measurement, density, pieceweight, ingredienttype } = data;
    const exists = await Ingredients.findOne({ where: { ingredientid } });
    if (!exists)
        throw new NotExistsError('ingredient');
    const duplicateName = await Ingredients.findOne({ where: { ingredientname } });
    if (duplicateName && duplicateName.ingredientid != ingredientid) {
        throw new AlreadyExistsError('ingredient (name)');
    }
    const upd = await Ingredients.update({
        ingredientname,
        measurement: measurement ?? exists.measurement,
        density: density ?? exists.density,
        pieceweight: pieceweight ?? exists.pieceweight,
        ingredienttype: ingredienttype ?? exists.ingredienttype
    }, { where: { ingredientid } });
    return upd ? data : null;
};

exports.delete = async (ingredientid) => {
    const exists = await Ingredients.findOne({ where: { ingredientid } });
    if (!exists)
        throw new NotExistsError('ingredient');
    const result = await exists.destroy();
    return result ? exists : null;
};