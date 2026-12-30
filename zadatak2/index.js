const express = require('express');
const path = require('path');
const { Prijava, pripremiBazu } = require('./baza');

const app = express();

function javniPodaci(prijava) {
    return { id: prijava.id, naziv: prijava.naziv };
}

app.get('/', function (req, res) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/prijave', async function (req, res) {
    try {
        const prijave = await Prijava.findAll({
            attributes: ['id', 'naziv'],
            order: [['id', 'ASC']]
        });

        res.json(prijave.map(javniPodaci));
    } catch (err) {
        res.status(500).json({ poruka: 'Greška prilikom čitanja iz baze.' });
    }
});

app.get('/prijave/:id', async function (req, res) {
    const id = Number(req.params.id);

    if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ poruka: 'Identifikator mora biti pozitivan cijeli broj.' });
    }

    try {
        const prijava = await Prijava.findByPk(id, { attributes: ['id', 'naziv'] });

        if (!prijava) {
            return res.status(404).json({ poruka: 'Prijava nije pronađena.' });
        }

        res.json(javniPodaci(prijava));
    } catch (err) {
        res.status(500).json({ poruka: 'Greška prilikom čitanja iz baze.' });
    }
});

pripremiBazu()
    .then(function () {
        app.listen(8080, function () {
            console.log('Server radi na http://localhost:8080');
        });
    })
    .catch(function (err) {
        console.error('Greška pri pripremi baze:', err.message);
        process.exit(1);
    });
