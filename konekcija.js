const { Sequelize } = require('sequelize');
const mysql = require('mysql2/promise');

const baza = process.env.DB_NAME || 'wt26';
const korisnik = process.env.DB_USER || 'root';
const lozinka = process.env.DB_PASSWORD || 'password';
const host = process.env.DB_HOST || 'localhost';

const sequelize = new Sequelize(baza, korisnik, lozinka, {
    host: host,
    dialect: 'mysql',
    logging: false,
    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000
    }
});

async function kreirajBazu() {
    const konekcija = await mysql.createConnection({ host: host, user: korisnik, password: lozinka });
    await konekcija.query('CREATE DATABASE IF NOT EXISTS ??', [baza]);
    await konekcija.end();
}

module.exports = { sequelize, kreirajBazu };
