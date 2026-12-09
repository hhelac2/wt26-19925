const express = require('express');
const app = express();

const ponude = [
    { id: 1, naziv: 'Laptop', cijena: 1200 },
    { id: 2, naziv: 'Monitor', cijena: 350 },
    { id: 3, naziv: 'Tastatura', cijena: 80 },
    { id: 4, naziv: 'Mis', cijena: 40 }
];

// Specificna ruta mora biti prije parametrizovane rute.
// U suprotnom bi se "izvjestaj" protumacio kao id.

// Zbirni izvjestaj
app.get('/ponude/izvjestaj', function (req, res) {
    const ukupnaVrijednost = ponude.reduce(
        (suma, p) => suma + p.cijena, 0
    );

    res.json({
        ukupanBrojPonuda: ponude.length,
        ukupnaVrijednost: ukupnaVrijednost
    });
});

// Dohvat pojedinacne ponude
app.get('/ponude/:id', function (req, res) {
    const id = Number(req.params.id);

    const ponuda = ponude.find(p => p.id === id);

    if (!ponuda) {
        return res.status(404).json({
            message: 'Ponuda nije pronadjena.'
        });
    }

    res.json(ponuda);
});

// Alternativno rjesenje je promjena putanje izvjestaja
// u /izvjestaj/ponude, cime se izbjegava preklapanje ruta.

app.listen(8080, function () {
    console.log('Server radi na portu 8080.');
});