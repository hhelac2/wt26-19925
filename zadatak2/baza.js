const sqlite3 = require('sqlite3');
const path = require('path');

const db = new sqlite3.Database(path.join(__dirname, 'baza.db'));

function pripremiBazu(callback) {
    db.exec(`
        CREATE TABLE IF NOT EXISTS prijave (
            id INTEGER PRIMARY KEY,
            naziv TEXT NOT NULL,
            kontakt TEXT NOT NULL,
            internaNapomena TEXT
        );

        INSERT OR IGNORE INTO prijave (id, naziv, kontakt, internaNapomena) VALUES
            (1, 'Kvar ulične rasvjete', 'amar.test@example.com', 'Proslijediti dežurnoj ekipi'),
            (2, 'Oštećena klupa u parku', 'lejla.test@example.com', 'Prijavljeno već drugi put'),
            (3, 'Curenje vode', 'tarik.test@example.com', 'Hitno, provjeriti račun korisnika'),
            (4, 'Pun kontejner', 'nina.test@example.com', 'Niski prioritet');
    `, callback);
}

module.exports = { db, pripremiBazu };
