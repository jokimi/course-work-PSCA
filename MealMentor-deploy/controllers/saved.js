const savedService = require('../services/savedService');

async function renderSaved(req, res, next) {
    try {
        res.render('saved', { title: 'Сохранённое' });
    }
    catch (e) {
        next(e);
    }
}

async function findAllForUser(req, res, next) {
    try {
        const userid = req.user.userid;
        const all = await savedService.findAllForUser(userid);
        return res.json({saved: all});
    }
    catch (e) {
        next(e);
    }
}

async function create(req, res, next) {
    try {
        const data = await savedService.create({ userid: req.user.userid, recipeid: req.params.recipeid });
        return res.json(data);
    }
    catch (e) {
        next(e);
    }
}

async function remove(req, res, next) {
    try {
        const { recipeid } = req.params;
        const userid = req.user.userid;
        const result = await savedService.delete(recipeid, userid);
        return res.json(result);
    }
    catch (e) {
        next(e);
    }
}

module.exports = {
    findAllForUser,
    create,
    delete: remove,
    renderSaved,
};