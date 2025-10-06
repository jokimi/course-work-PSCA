const Categories = require('../models').categories;
const { AlreadyExistsError, NotExistsError } = require('../helpers/errors/customError');

exports.findAll = async () => {
    const all = await Categories.findAll({
        raw: true,
        nest: true,
    });
    return all;
};

exports.findOne = async (categoryid) => {
    const all = await Categories.findByPk(categoryid);
    return all;
};

exports.create = async (categoryname) => {
    const exists = await Categories.findOne({ where: { categoryname } });
    if (exists)
        throw new AlreadyExistsError();
    const data = await Categories.create({ categoryname });
    return data;
};

exports.update = async (data) => {
    const { categoryid, categoryname } = data;
    const exists = await Categories.findOne({ where: { categoryid } });
    if (!exists)
        throw new NotExistsError('category');
    const duplicateName = await Categories.findOne({ where: { categoryname } });
    if (duplicateName && duplicateName.categoryid != categoryid) {
        throw new AlreadyExistsError('category');
    }
    const upd = await Categories.update({ categoryname }, { where: { categoryid } });
    return upd ? data : null;
};

exports.delete = async (categoryid) => {
    const exists = await Categories.findOne({ where: { categoryid } });
    if (!exists)
        throw new NotExistsError('category');
    const result = await exists.destroy();
    return result ? exists : null;
};