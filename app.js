const express = require('express');
const path = require('path');
const db = require('./db');

const app = express();
const PORT = 3000;

db.initDb();

// View engine setup
app.set('view engine', 'ejs'); // setting the view engine to embedded javascript
app.set('views', path.join(__dirname, 'views')); // telling express that templates will be on the "views" folder
//

// Middlewares
app.use(express.urlencoded({ extended: true })); // HTML form bodies are URL encoded by default, this parses them to a javascript object
app.use(express.static(path.join(__dirname, 'public'))); // serve files from the public folder
//

const getConversions = async () => {
    const response = await fetch(`https://open.er-api.com/v6/latest/USD`);

    if (!response.ok) {
        throw new Error('Rates API failed');
    }
    
    const data = await response.json();

    return data;
};

// Routes
app.get('/', async (req, res) => {
    const conversions = await getConversions();

    const currencies = Object.entries(conversions.rates).map((currencyObj) => currencyObj.at(0));

    res.render('index', {
        currencies,
        convertedAmount: 0,
        conversions: [],
    });
});

app.post('/convert/', async (req, res) => {
    const usdAmount = req.body.usdAmount;
    const currency = req.body.currency;

    if (usdAmount > 0 && currency) {
        const conversions = await getConversions();

        const rate = conversions.rates[currency];

        const convertedAmount = usdAmount * rate;

        const currencies = Object.entries(conversions.rates).map((currencyObj) => currencyObj.at(0));

        db.createConversion(usdAmount, currency, rate, convertedAmount);

        const conversionHistory = db.getConversions();
        
        res.render('index', {
            currencies,
            convertedAmount,
            conversions: conversionHistory,
        });
    }
});
//

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});