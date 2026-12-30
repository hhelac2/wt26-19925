const express = require('express');
const path = require('path');
const { Prijava, pripremiBazu } = require('./baza');

const app = express();

app.get('/', function (req, res) {
    res.sendFile(path.join(__dirname, 'public', 'pocetni.html'));
});

app.get('/prijave', async function (req, res) {
    try {
        res.json(await Prijava.findAll());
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
