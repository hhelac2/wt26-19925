const { DataTypes } = require('sequelize');
const { sequelize, kreirajBazu } = require('../konekcija');

const Prijava = sequelize.define('Prijava', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    naziv: { type: DataTypes.STRING, allowNull: false },
    kontakt: { type: DataTypes.STRING, allowNull: false },
    internaNapomena: { type: DataTypes.STRING }
}, {
    tableName: 'prijave',
    timestamps: false
});

async function pripremiBazu() {
    await kreirajBazu();
    await sequelize.sync();

    await Prijava.bulkCreate([
        { id: 1, naziv: 'Kvar ulične rasvjete', kontakt: 'amar.test@example.com', internaNapomena: 'Proslijediti dežurnoj ekipi' },
        { id: 2, naziv: 'Oštećena klupa u parku', kontakt: 'lejla.test@example.com', internaNapomena: 'Prijavljeno već drugi put' },
        { id: 3, naziv: 'Curenje vode', kontakt: 'tarik.test@example.com', internaNapomena: 'Hitno, provjeriti račun korisnika' },
        { id: 4, naziv: 'Pun kontejner', kontakt: 'nina.test@example.com', internaNapomena: 'Niski prioritet' }
    ], { ignoreDuplicates: true });
}

module.exports = { Prijava, pripremiBazu };
