const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();

const imenik = path.join(__dirname, 'imenik.txt');

app.use(express.urlencoded({ extended: true }));

app.get('/unos', function (req, res) {
    res.sendFile(path.join(__dirname, 'forma.html'));
});

app.post('/', function (req, res) {

    let tijelo = req.body;

    let novaLinija = tijelo.ime + ',' +
                     tijelo.prezime + ',' +
                     tijelo.adresa + ',' +
                     tijelo.broj_telefona;

    fs.appendFile(imenik, novaLinija + '\r\n', function (err) {

        if (err) {
            res.status(500).send('Upis nije uspio.');
            return;
        }

        fs.readFile(imenik, 'utf8', function (err, data) {

            if (err) {
                res.status(500).send('Citanje nije uspjelo.');
                return;
            }

            let redovi = data.trim().split(/\r?\n/);

            let html = `
                <!DOCTYPE html>
                <html lang="bs">
                <head>
                    <meta charset="UTF-8">
                    <title>Imenik</title>
                </head>
                <body>
                    <h1>Imenik</h1>

                    <table border="1" cellpadding="8">
                        <tr>
                            <th>Ime</th>
                            <th>Prezime</th>
                            <th>Adresa</th>
                            <th>Broj telefona</th>
                        </tr>
            `;

            for (let red of redovi) {

                let podaci = red.split(',');

                html += `
                    <tr>
                        <td>${escapeHtml(podaci[0])}</td>
                        <td>${escapeHtml(podaci[1])}</td>
                        <td>${escapeHtml(podaci.slice(2, -1).join(','))}</td>
                        <td>${escapeHtml(podaci[podaci.length - 1])}</td>
                    </tr>
                `;
            }

            html += `
                    </table>

                    <br>
                    <a href="/unos">Dodaj novi unos</a>
                </body>
                </html>
            `;

            res.send(html);
        });
    });
});

function escapeHtml(tekst) {
    return String(tekst ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

app.listen(8080, function () {
    console.log('Server radi na http://localhost:8080/unos');
});