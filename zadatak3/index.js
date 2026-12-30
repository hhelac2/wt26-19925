const express = require('express');
const sqlite3 = require('sqlite3');
const path = require('path');

const app = express();
const db = new sqlite3.Database(path.join(__dirname, 'baza.db'));

function izracunajPregled(stavke) {
    const grupe = new Map();
    let ukupnoStavki = 0;
    let ukupnaKolicina = 0;

    for (const stavka of stavke) {
        if (!grupe.has(stavka.kategorija)) {
            grupe.set(stavka.kategorija, {
                kategorija: stavka.kategorija,
                brojStavki: 0,
                ukupnaKolicina: 0
            });
        }

        const grupa = grupe.get(stavka.kategorija);
        grupa.brojStavki++;
        grupa.ukupnaKolicina += stavka.kolicina;

        ukupnoStavki++;
        ukupnaKolicina += stavka.kolicina;
    }

    return {
        kategorije: Array.from(grupe.values()),
        ukupnoStavki: ukupnoStavki,
        ukupnaKolicina: ukupnaKolicina
    };
}

function escapeHtml(tekst) {
    return String(tekst ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function stranica(sadrzaj) {
    return `<!DOCTYPE html>
<html lang="bs">
<head>
    <meta charset="UTF-8">
    <title>Pregled evidencije</title>
    <style>
        table { border-collapse: collapse; }
        th, td { border: 1px solid black; padding: 8px; }
    </style>
</head>
<body>
    <h1>Pregled evidencije</h1>
    ${sadrzaj}
</body>
</html>`;
}

function tabelaPregleda(pregled) {
    const redovi = pregled.kategorije.map(function (grupa) {
        return `<tr>
            <td>${escapeHtml(grupa.kategorija)}</td>
            <td>${grupa.brojStavki}</td>
            <td>${grupa.ukupnaKolicina}</td>
        </tr>`;
    }).join('');

    return `<table>
        <thead>
            <tr><th>Kategorija</th><th>Broj stavki</th><th>Zbir količina</th></tr>
        </thead>
        <tbody>${redovi}</tbody>
        <tfoot>
            <tr><th>Ukupno</th><th>${pregled.ukupnoStavki}</th><th>${pregled.ukupnaKolicina}</th></tr>
        </tfoot>
    </table>`;
}

app.get('/', function (req, res) {
    res.redirect('/pregled');
});

app.get('/pregled', function (req, res) {
    const format = req.query.format ?? 'html';

    if (format !== 'html' && format !== 'json') {
        return res.status(400).json({ poruka: 'Nepodržan format. Koristite html ili json.' });
    }

    function posaljiPoruku(status, poruka) {
        if (format === 'json') {
            return res.status(status).json({ poruka: poruka });
        }

        res.status(status).send(stranica(`<p>${poruka}</p>`));
    }

    db.all('SELECT kategorija, kolicina FROM stavka', function (err, stavke) {
        if (err) {
            console.error(err.message);
            return posaljiPoruku(500, 'Došlo je do greške prilikom izvršavanja upita nad bazom.');
        }

        if (stavke.length === 0) {
            return posaljiPoruku(200, 'Evidencija je prazna, nema stavki za prikaz.');
        }

        const pregled = izracunajPregled(stavke);

        if (format === 'json') {
            return res.json(pregled);
        }

        res.send(stranica(tabelaPregleda(pregled)));
    });
});

db.exec(`
    CREATE TABLE IF NOT EXISTS stavka (
        id INTEGER PRIMARY KEY,
        naziv TEXT NOT NULL,
        kategorija TEXT NOT NULL,
        kolicina INTEGER NOT NULL CHECK (kolicina >= 0)
    );

    INSERT OR IGNORE INTO stavka (id, naziv, kategorija, kolicina) VALUES
        (1, 'Laptop', 'Elektronika', 5),
        (2, 'Monitor', 'Elektronika', 8),
        (3, 'Tastatura', 'Elektronika', 15),
        (4, 'Radni sto', 'Namještaj', 4),
        (5, 'Stolica', 'Namještaj', 12),
        (6, 'Sveska', 'Kancelarijski materijal', 50),
        (7, 'Olovka', 'Kancelarijski materijal', 120);
`, function (err) {
    if (err) {
        console.error('Greška pri pripremi baze:', err.message);
        process.exit(1);
    }

    app.listen(8080, function () {
        console.log('Server radi na http://localhost:8080/pregled');
    });
});
