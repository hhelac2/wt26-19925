const express = require('express');
const { DataTypes, Op } = require('sequelize');
const path = require('path');
const { sequelize, kreirajBazu } = require('../konekcija');

const app = express();
const Artikal = sequelize.define('Artikal', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    naziv: { type: DataTypes.STRING, allowNull: false },
    kolicina: { type: DataTypes.INTEGER, allowNull: false, validate: { min: 0 } }
}, {
    tableName: 'artikli',
    timestamps: false
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

function pozitivanCijeliBroj(vrijednost) {
    if (typeof vrijednost === 'string') {
        if (!/^\d+$/.test(vrijednost.trim())) {
            return null;
        }
        vrijednost = Number(vrijednost);
    }

    if (!Number.isSafeInteger(vrijednost) || vrijednost <= 0) {
        return null;
    }

    return vrijednost;
}

app.get('/artikli/:id', async function (req, res) {
    const id = pozitivanCijeliBroj(req.params.id);

    if (id === null) {
        return res.status(400).json({ poruka: 'Identifikator mora biti pozitivan cijeli broj.' });
    }

    try {
        const artikal = await Artikal.findByPk(id);

        if (!artikal) {
            return res.status(404).json({ poruka: 'Artikal ne postoji.' });
        }

        res.json(artikal);
    } catch (err) {
        res.status(500).json({ poruka: 'Greška prilikom čitanja iz baze.' });
    }
});

app.post('/izdaj', async function (req, res) {
    const tijelo = req.body || {};
    const id = pozitivanCijeliBroj(tijelo.id);
    const kolicina = pozitivanCijeliBroj(tijelo.kolicina);

    if (id === null) {
        return res.status(400).json({ poruka: 'Identifikator mora biti pozitivan cijeli broj.' });
    }

    if (kolicina === null) {
        return res.status(400).json({ poruka: 'Količina mora biti pozitivan cijeli broj.' });
    }

    try {
        if (!await Artikal.findByPk(id)) {
            return res.status(404).json({ poruka: 'Artikal ne postoji.' });
        }

        const [brojIzmijenjenih] = await Artikal.update(
            { kolicina: sequelize.literal(`kolicina - ${kolicina}`) },
            { where: { id: id, kolicina: { [Op.gte]: kolicina } } }
        );

        if (brojIzmijenjenih === 0) {
            return res.status(409).json({ poruka: 'Nema dovoljno artikala na zalihama.' });
        }

        res.json({
            poruka: 'Artikal je uspješno izdat.',
            izdato: kolicina,
            artikal: await Artikal.findByPk(id)
        });
    } catch (err) {
        res.status(500).json({ poruka: 'Greška prilikom rada sa bazom.' });
    }
});

app.use(function (err, req, res, next) {
    res.status(err.status || 500).json({ poruka: 'Zahtjev nije ispravan.' });
});

async function pokreni() {
    await kreirajBazu();
    await sequelize.sync();

    await Artikal.bulkCreate([
        { id: 1, naziv: 'Sveska A4', kolicina: 25 },
        { id: 2, naziv: 'Hemijska olovka', kolicina: 100 },
        { id: 3, naziv: 'Toner za printer', kolicina: 0 },
        { id: 4, naziv: 'USB memorija', kolicina: 7 }
    ], { ignoreDuplicates: true });

    app.listen(8080, function () {
        console.log('Server radi na http://localhost:8080');
    });
}

pokreni().catch(function (err) {
    console.error('Greška pri pripremi baze:', err.message);
    process.exit(1);
});
