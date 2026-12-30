const express = require('express');
const path = require('path');
const { db, pripremiBazu } = require('./baza');

const app = express();

function javniPodaci(prijava) {
    return { id: prijava.id, naziv: prijava.naziv };
}

app.get('/', function (req, res) {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/prijave', function (req, res) {
    db.all('SELECT id, naziv FROM prijave ORDER BY id', function (err, prijave) {
        if (err) {
            return res.status(500).json({ poruka: 'Greška prilikom čitanja iz baze.' });
        }

        res.json(prijave.map(javniPodaci));
    });
});

app.get('/prijave/:id', function (req, res) {
    const id = Number(req.params.id);

    if (!/^\d+$/.test(req.params.id) || !Number.isSafeInteger(id) || id <= 0) {
        return res.status(400).json({ poruka: 'Identifikator mora biti pozitivan cijeli broj.' });
    }

    db.get('SELECT id, naziv FROM prijave WHERE id = ?', [id], function (err, prijava) {
        if (err) {
            return res.status(500).json({ poruka: 'Greška prilikom čitanja iz baze.' });
        }

        if (!prijava) {
            return res.status(404).json({ poruka: 'Prijava nije pronađena.' });
        }

        res.json(javniPodaci(prijava));
    });
});

pripremiBazu(function (err) {
    if (err) {
        console.error('Greška pri pripremi baze:', err.message);
        process.exit(1);
    }

    app.listen(8080, function () {
        console.log('Server radi na http://localhost:8080');
    });
});
