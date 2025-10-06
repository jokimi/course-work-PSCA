module.exports = (sequelize, DataTypes) => {
    return sequelize.define('tokens', {
        tokenid: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        userid: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'users',
                key: 'userid',
            },
        },
        refreshtoken: {
            type: DataTypes.STRING,
            allowNull: false
        }
    }, {
        timestamps: true,
        createdAt: 'createdAt',
        updatedAt: 'updatedAt',
        tableName: 'tokens',
        schema: 'public',
        freezeTableName: true,
        paranoid: false,
        indexes: [
            {
                name: 'tokens_pkey',
                unique: true,
                fields: [
                    { name: 'tokenid' },
                ],
            },
        ],
    });
};