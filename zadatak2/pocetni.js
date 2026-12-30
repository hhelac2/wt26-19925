const express = require('express');
const path = require('path');
const { db, pripremiBazu } = require('./baza');

const app = express();

app.get('/', function (req, res) {
    res.sendFile(path.join(__dirname, 'public', 'pocetni.html'));
});

app.get('/prijave', function (req, res) {
    db.all('SELECT * FROM prijave', function (err, prijave) {
        if (err) {
            return res.status(500).json({ poruka: 'Greška prilikom čitanja iz baze.' });
        }

        res.json(prijave);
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
