const categoriesService = require('../services/categoriesService');

async function findAll(req, res, next) {
    try {
        const all = await categoriesService.findAll();
        return res.json(all);
    }
    catch (e) {
        next(e);
    }
}

async function get(req, res, next) {
    try {
        let { categoryid } = req.params;
        const all = await categoriesService.findOne(categoryid);
        return res.json(all);
    }
    catch (e) {
        next(e);
    }
}

async function create(req, res, next) {
    try {
        const { categoryname } = req.body;
        const data = await categoriesService.create(categoryname);
        return res.json(data);
    }
    catch (e) {
        next(e);
    }
}

async function update(req, res, next) {
    try {
        const num = await categoriesService.update(req.body);
        return res.json(num);
    }
    catch (e) {
        next(e);
    }
}

async function remove(req, res, next) {
    try {
        const { categoryid } = req.params;
        const num = await categoriesService.delete(categoryid);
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