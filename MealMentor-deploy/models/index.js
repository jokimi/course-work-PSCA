const Sequelize = require('sequelize');
const options = require('../configs/sequelizeconfig.json');

console.log("Connecting to the database...");
const connection = new Sequelize('postgres://postgres:jokimi@db:5432/MealMentor?sslmode=disable', options);
console.log("Connection attempted!");

module.exports = require('./init-models')(connection);
module.exports.token = require('./token');