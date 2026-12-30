const express = require('express');
const sqlite3 = require('sqlite3');
const path = require('path');

const app = express();
const db = new sqlite3.Database(path.join(__dirname, 'baza.db'));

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

app.get('/artikli/:id', function (req, res) {
    const id = pozitivanCijeliBroj(req.params.id);

    if (id === null) {
        return res.status(400).json({ poruka: 'Identifikator mora biti pozitivan cijeli broj.' });
    }

    db.get('SELECT id, naziv, kolicina FROM artikli WHERE id = ?', [id], function (err, artikal) {
        if (err) {
            return res.status(500).json({ poruka: 'Greška prilikom čitanja iz baze.' });
        }

        if (!artikal) {
            return res.status(404).json({ poruka: 'Artikal ne postoji.' });
        }

        res.json(artikal);
    });
});

app.post('/izdaj', function (req, res) {
    const tijelo = req.body || {};
    const id = pozitivanCijeliBroj(tijelo.id);
    const kolicina = pozitivanCijeliBroj(tijelo.kolicina);

    if (id === null) {
        return res.status(400).json({ poruka: 'Identifikator mora biti pozitivan cijeli broj.' });
    }

    if (kolicina === null) {
        return res.status(400).json({ poruka: 'Količina mora biti pozitivan cijeli broj.' });
    }

    db.get('SELECT id FROM artikli WHERE id = ?', [id], function (err, artikal) {
        if (err) {
            return res.status(500).json({ poruka: 'Greška prilikom čitanja iz baze.' });
        }

        if (!artikal) {
            return res.status(404).json({ poruka: 'Artikal ne postoji.' });
        }

        db.all(
            'UPDATE artikli SET kolicina = kolicina - ? WHERE id = ? AND kolicina >= ? RETURNING id, naziv, kolicina',
            [kolicina, id, kolicina],
            function (err, redovi) {
                if (err) {
                    return res.status(500).json({ poruka: 'Greška prilikom upisa u bazu.' });
                }

                if (redovi.length === 0) {
                    return res.status(409).json({ poruka: 'Nema dovoljno artikala na zalihama.' });
                }

                res.json({
                    poruka: 'Artikal je uspješno izdat.',
                    izdato: kolicina,
                    artikal: redovi[0]
                });
            }
        );
    });
});

app.use(function (err, req, res, next) {
    res.status(err.status || 500).json({ poruka: 'Zahtjev nije ispravan.' });
});

db.exec(`
    CREATE TABLE IF NOT EXISTS artikli (
        id INTEGER PRIMARY KEY,
        naziv TEXT NOT NULL,
        kolicina INTEGER NOT NULL CHECK (kolicina >= 0)
    );

    INSERT OR IGNORE INTO artikli (id, naziv, kolicina) VALUES
        (1, 'Sveska A4', 25),
        (2, 'Hemijska olovka', 100),
        (3, 'Toner za printer', 0),
        (4, 'USB memorija', 7);
`, function (err) {
    if (err) {
        console.error('Greška pri pripremi baze:', err.message);
        process.exit(1);
    }

    app.listen(8080, function () {
        console.log('Server radi na http://localhost:8080');
    });
});
