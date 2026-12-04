
const http = require('http');
const fs = require('fs');
const url = require('url');
const path = require('path');

http.createServer(function (req, res) {

    const parsedUrl = url.parse(req.url, true);

    if (parsedUrl.pathname !== '/provjera') {
        res.writeHead(404, {
            'Content-Type': 'text/plain; charset=utf-8'
        });
        res.end('Ruta nije pronađena.');
        return;
    }

    if (req.method !== 'POST') {
        res.writeHead(405, {
            'Allow': 'POST',
            'Content-Type': 'text/plain; charset=utf-8'
        });
        res.end('Dozvoljena je samo POST metoda.');
        return;
    }

    const contentType = (req.headers['content-type'] || '')
        .split(';')[0].trim().toLowerCase();

    if (contentType !== 'application/x-www-form-urlencoded') {
        res.writeHead(415, {
            'Content-Type': 'text/plain; charset=utf-8'
        });
        res.end('Nepodržan tip sadržaja.');
        return;
    }

    let tijeloZahtjeva = '';

    req.setEncoding('utf8');

    req.on('data', function (data) {
        tijeloZahtjeva += data;
    });

    req.on('end', function () {

        const parametri = new url.URLSearchParams(tijeloZahtjeva);

        const sifra = parametri.get('sifra');
        const unosKolicine = parametri.get('kolicina');
        const kolicina = Number(unosKolicine);

        if (!sifra || !sifra.trim() ||
            !unosKolicine ||
            !/^\d+$/.test(unosKolicine) ||
            !Number.isSafeInteger(kolicina) ||
            kolicina <= 0) {

            res.writeHead(400, {
                'Content-Type': 'text/plain; charset=utf-8'
            });
            res.end('Potrebno je unijeti šifru i pozitivnu cijelu količinu.');
            return;
        }

        fs.readFile(path.join(__dirname, 'katalog.csv'), function (err, data) {

            if (err) {
                res.writeHead(500, {
                    'Content-Type': 'text/plain; charset=utf-8'
                });
                res.end('Greška prilikom čitanja kataloga.');
                return;
            }

            const redovi = data.toString('utf-8')
                .trim()
                .split(/\r?\n/)
                .slice(1)
                .filter(red => red.trim() !== '');

            const artikli = redovi.map(function (red) {
                const kolone = red.split(',');

                return {
                    sifra: kolone[0],
                    naziv: kolone[1],
                    dostupno: Number(kolone[2])
                };
            });

            const artikl = artikli.find(function (a) {
                return a.sifra === sifra;
            });

            if (!artikl) {
                res.writeHead(404, {
                    'Content-Type': 'text/plain; charset=utf-8'
                });
                res.end('Artikl sa unesenom šifrom nije pronađen.');
                return;
            }

            const moguceIzdati = kolicina <= artikl.dostupno;

            const poruka = moguceIzdati
                ? 'Tražena količina je dostupna.'
                : 'Nedovoljna količina na zalihama.';

            const xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
                '<provjera>\n' +
                '    <sifra>' + artikl.sifra + '</sifra>\n' +
                '    <trazena_kolicina>' + kolicina +
                '</trazena_kolicina>\n' +
                '    <dostupna_kolicina>' + artikl.dostupno +
                '</dostupna_kolicina>\n' +
                '    <moguce_izdati>' + moguceIzdati +
                '</moguce_izdati>\n' +
                '    <poruka>' + poruka + '</poruka>\n' +
                '</provjera>';

            res.writeHead(200, {
                'Content-Type': 'application/xml; charset=utf-8'
            });

            res.end(xml);
        });
    });

}).listen(8080, function () {
    console.log('Server pokrenut na http://localhost:8080');
});
