
const http = require('http');
const fs = require('fs');
const path = require('path');

http.createServer(function (req, res) {

    if (req.method !== 'GET') {
        res.writeHead(405, {
            'Allow': 'GET',
            'Content-Type': 'text/plain; charset=utf-8'
        });
        res.end('Dozvoljena je samo GET metoda.');
        return;
    }

    fs.readFile(path.join(__dirname, 'imenik.txt'), function (err, data) {

        if (err) {
            res.writeHead(500, {
                'Content-Type': 'application/json; charset=utf-8'
            });
            res.end(JSON.stringify({
                greska: 'Greška prilikom čitanja datoteke.'
            }));
            return;
        }

        let redovi = data.toString('utf-8')
            .trim()
            .split(/\r?\n/);

        let imenik = redovi.filter(red => red.trim() !== '')
            .map(function (red) {
                let podaci = red.split(',');

                return {
                    ime: podaci[0],
                    prezime: podaci[1],
                    adresa: podaci[2],
                    broj_telefona: podaci[3]
                };
            });

        res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8'
        });

        res.end(JSON.stringify(imenik, null, 2));
    });

}).listen(8080, function () {
    console.log('Server pokrenut na http://localhost:8080');
});
