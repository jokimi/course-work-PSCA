const mealsService = require('../services/mealsService');

async function findAll(req, res, next) {
    try {
        const all = await mealsService.findAll();
        return res.json(all);
    }
    catch (e) {
        next(e);
    }
}

async function get(req, res, next) {
    try {
        let { mealid } = req.params;
        const all = await mealsService.findOne(mealid);
        return res.json(all);
    }
    catch (e) {
        next(e);
    }
}

async function create(req, res, next) {
    try {
        const { mealname } = req.body;
        if (!mealname || typeof mealname !== 'string') {
            return res.status(400).json({ message: 'Название приёма пищи отсутствует или имеет неверный формат!' });
        }
        const data = await mealsService.create(mealname);
        return res.json(data);
    }
    catch (e) {
        next(e);
    }
}

async function update(req, res, next) {
    try {
        const num = await mealsService.update(req.body);
        return res.json(num);
    }
    catch (e) {
        next(e);
    }
}

async function remove(req, res, next) {
    try {
        const { mealid } = req.params;
        const num = await mealsService.delete(mealid);
        return res.json(num);
    }
    catch (e) {
        next(e);
    }
}

module.exports = {
    findAll,
    create,
    update,
    delete: remove,
    get,
};