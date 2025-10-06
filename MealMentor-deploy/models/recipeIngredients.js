module.exports = function DefineRecipeIngredients(sequelize, DataTypes) {
    return sequelize.define('recipe_ingredients', {
        riid: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
        },
        recipeid: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'recipes',
                key: 'recipeid',
            },
        },
        ingredientid: {
            type: DataTypes.INTEGER,
            references: {
                model: 'ingredients',
                key: 'ingredientid',
            },
        },
        quantity: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1,
        },
    }, {
        sequelize,
        tableName: 'recipe_ingredients',
        schema: 'public',
        timestamps: false,
        indexes: [
            {
                name: 'recipe_ingredients_pkey',
                unique: true,
                fields: [
                    { name: 'riid' },
                ],
            },
        ],
    });
};