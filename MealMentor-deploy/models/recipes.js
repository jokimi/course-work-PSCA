module.exports = function DefineRecipes(sequelize, DataTypes) {
    return sequelize.define('recipes', {
        recipeid: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
        },
        categoryid: {
            type: DataTypes.INTEGER,
            references: {
                model: 'categories',
                key: 'categoryid',
            },
        },
        authorid: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'userid',
            },
        },
        mealid: {
            type: DataTypes.INTEGER,
            references: {
                model: 'meals',
                key: 'mealid',
            },
        },
        datepublished: {
            type: DataTypes.DATEONLY,
            allowNull: true,
        },
        timetocook: {
            type: DataTypes.INTEGER,
            allowNull: true,
        },
        instruction: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        title: {
            type: DataTypes.TEXT,
            allowNull: false,
        },
        isapproved:{
            type: DataTypes.BOOLEAN,
            defaultValue: false,
        },
    }, {
        sequelize,
        tableName: 'recipes',
        schema: 'public',
        timestamps: false,
        indexes: [
            {
                name: 'recipes_pkey',
                unique: true,
                fields: [
                    { name: 'recipeid' },
                ],
            },
        ],
    });
};