const Database = require('better-sqlite3');
const db = new Database('currency.db');

const initDb = () => {
    db.prepare(`
        CREATE TABLE IF NOT EXISTS conversions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            usd_amount REAL NOT NULL,
            target_currency TEXT NOT NULL,
            rate REAL NOT NULL,
            converted_amount REAL NOT NULL
        );
    `).run();
};

const createConversion = (usdAmount, targetCurrency, rate, convertedAmount) => {
    db.prepare(`
        INSERT INTO conversions (id, usd_amount, target_currency, rate, converted_amount)
        VALUES (NULL, ?, ?, ?, ?)    
    `).run(usdAmount, targetCurrency, rate, convertedAmount);
};

const getConversions = () => {
    return db.prepare(`SELECT * FROM conversions`).all();
};

module.exports = {
    initDb,
    createConversion,
    getConversions,
};