module.exports = function DefineIngredients(sequelize, DataTypes) {
    return sequelize.define('ingredients', {
        ingredientid: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
        },
        ingredientname: {
            type: DataTypes.TEXT,
            allowNull: false,
            unique: 'Name constraint',
        },
        measurement: {
            type: DataTypes.TEXT,
            allowNull: true,
        },
        density: {
            type: DataTypes.FLOAT,
            defaultValue: 1.0
        },
        pieceweight: {
            type: DataTypes.FLOAT,
            field: 'pieceweight',
            defaultValue: 0
        },
        ingredienttype: {
            type: DataTypes.TEXT,
            field: 'ingredienttype',
            defaultValue: ''
        }
    }, {
        sequelize,
        tableName: 'ingredients',
        schema: 'public',
        timestamps: false,
        indexes: [
            {
                name: 'Name constraint',
                unique: true,
                fields: [
                    { name: 'ingredientname' },
                ],
            },
            {
                name: 'ingredients_pkey',
                unique: true,
                fields: [
                    { name: 'ingredientid' },
                ],
            },
        ],
    });
};