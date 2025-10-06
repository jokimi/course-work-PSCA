module.exports = function DefineSaved(sequelize, DataTypes) {
    return sequelize.define('saved',
        {
            userid: {
                type: DataTypes.INTEGER,
                allowNull: false,
                primaryKey: true,
                references: {
                    model: 'users',
                    key: 'userid',
                },
            },
            recipeid: {
                type: DataTypes.INTEGER,
                allowNull: false,
                primaryKey: true,
                references: {
                    model: 'recipes',
                    key: 'recipeid',
                },
            },
        },
        {
            sequelize,
            tableName: 'saved',
            schema: 'public',
            timestamps: false,
            indexes: [
                {
                    name: 'saved_pkey',
                    unique: true,
                    fields: [
                        { name: 'userid' },
                        { name: 'recipeid' },
                    ],
                },
            ],
        }
    );
};