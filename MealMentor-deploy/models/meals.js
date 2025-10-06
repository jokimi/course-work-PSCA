module.exports = function DefineMeals(sequelize, DataTypes) {
    return sequelize.define('meals', {
        mealid: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
        },
        mealname: {
            type: DataTypes.TEXT,
            allowNull: false,
            unique: 'Meal constraint',
        },
    }, {
        sequelize,
        tableName: 'meals',
        schema: 'public',
        timestamps: false,
        indexes: [
            {
                name: 'Meal constraint',
                unique: true,
                fields: [
                    { name: 'mealname' },
                ],
            },
            {
                name: 'meals_pkey',
                unique: true,
                fields: [
                    { name: 'mealid' },
                ],
            },
        ],
    });
};