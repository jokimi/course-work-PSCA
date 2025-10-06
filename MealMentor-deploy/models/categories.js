module.exports = function DefineCategories(sequelize, DataTypes) {
    return sequelize.define('categories', {
        categoryid: {
            autoIncrement: true,
            type: DataTypes.INTEGER,
            allowNull: false,
            primaryKey: true,
        },
        categoryname: {
            type: DataTypes.TEXT,
            allowNull: false,
            unique: 'Category constraint',
        },
    }, {
        sequelize,
        tableName: 'categories',
        schema: 'public',
        timestamps: false,
        indexes: [
            {
                name: 'Category constraint',
                unique: true,
                fields: [
                    { name: 'categoryname' },
                ],
            },
            {
                name: 'categories_pkey',
                unique: true,
                fields: [
                    { name: 'categoryid' },
                ],
            },
        ],
    });
};