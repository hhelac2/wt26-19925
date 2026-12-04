
const http = require('http');
const fs = require('fs');
const url = require('url');
const path = require('path');

http.createServer(function (req, res) {

    const parsedUrl = url.parse(req.url, true);

    if (parsedUrl.pathname !== '/sazetak') {
        res.writeHead(404, {
            'Content-Type': 'text/plain; charset=utf-8'
        });
        res.end('Ruta nije pronađena.');
        return;
    }

    if (req.method !== 'GET') {
        res.writeHead(405, {
            'Allow': 'GET',
            'Content-Type': 'text/plain; charset=utf-8'
        });
        res.end('Dozvoljena je samo GET metoda.');
        return;
    }

    const format = parsedUrl.query.format === undefined
        ? 'json'
        : parsedUrl.query.format;

    if (format !== 'json' && format !== 'xml') {
        res.writeHead(400, {
            'Content-Type': 'text/plain; charset=utf-8'
        });
        res.end('Nepodržan format. Koristite json ili xml.');
        return;
    }

    fs.readFile(path.join(__dirname, 'podaci.csv'), function (err, data) {

        if (err) {
            res.writeHead(500, {
                'Content-Type': 'text/plain; charset=utf-8'
            });
            res.end('Greška prilikom čitanja datoteke.');
            return;
        }

        const redovi = data.toString('utf-8')
            .trim()
            .split(/\r?\n/)
            .slice(1)
            .filter(red => red.trim() !== '');

        let ukupnoSati = 0;
        let ukupnoZadataka = 0;

        redovi.forEach(function (red) {
            const kolone = red.split(',');

            ukupnoSati += Number(kolone[1]);
            ukupnoZadataka += Number(kolone[2]);
        });

        const sazetak = {
            broj_predmeta: redovi.length,
            ukupno_sati: ukupnoSati,
            ukupno_zadataka: ukupnoZadataka
        };

        if (format === 'json') {
            res.writeHead(200, {
                'Content-Type': 'application/json; charset=utf-8'
            });

            res.end(JSON.stringify(sazetak, null, 2));

        } else {
            const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
                '<sazetak>\n' +
                '    <broj_predmeta>' + sazetak.broj_predmeta +
                '</broj_predmeta>\n' +
                '    <ukupno_sati>' + sazetak.ukupno_sati +
                '</ukupno_sati>\n' +
                '    <ukupno_zadataka>' + sazetak.ukupno_zadataka +
                '</ukupno_zadataka>\n' +
                '</sazetak>';

            res.writeHead(200, {
                'Content-Type': 'application/xml; charset=utf-8'
            });

            res.end(xml);
        }
    });

}).listen(8080, function () {
    console.log('Server pokrenut na http://localhost:8080');
});
