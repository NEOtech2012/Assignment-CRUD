const express = require('express');
const mongoose = require('mongoose');
const morgan = require('morgan');
require('dotenv').config();
const Item = require('./models/Item'); // Make sure your file is models/Item.js (Capital I)

const app = express();

// 1. Middleware
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.set('view engine', 'ejs');

// 2. Database Connection (MongoDB)
const dbURI = process.env.MONGO_URI;
const PORT = process.env.PORT || 3000;

mongoose.connect(dbURI)
    .then(() => {
        console.log('✅ Connected to MongoDB successfully');
        // Start server only after DB connects
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    })
    .catch((err) => console.log('❌ DB Connection Error:', err));

// 3. Routes

// --- READ (Home Page) ---
app.get('/', async (req, res) => {
    try {
        // .sort({ createdAt: -1 }) shows the newest items first
        const items = await Item.find().sort({ createdAt: -1 });
        res.render('index', { title: 'Home', items });
    } catch (err) {
        console.log(err);
        res.status(500).send("Error retrieving items");
    }
});

// --- CREATE ---
// Matches form action="/items" in index.ejs
app.post('/items', (req, res) => {
    const item = new Item(req.body);
    item.save()
        .then(() => res.redirect('/'))
        .catch((err) => console.log(err));
});

// --- UPDATE (Step 1: Show Form) ---
// Matches link href="/edit/<%= item._id %>" in index.ejs
app.get('/edit/:id', (req, res) => {
    const id = req.params.id;
    Item.findById(id)
        .then(result => {
            res.render('edit', { title: 'Edit Item', item: result });
        })
        .catch(err => {
            console.log(err);
            res.redirect('/');
        });
});

// --- UPDATE (Step 2: Save Changes) ---
// Matches form action="/items/update/<%= item._id %>" in edit.ejs
app.post('/items/update/:id', (req, res) => {
    const id = req.params.id;
    Item.findByIdAndUpdate(id, req.body)
        .then(() => res.redirect('/'))
        .catch(err => console.log(err));
});

// --- DELETE ---
// Matches form action="/items/delete/<%= item._id %>" in index.ejs
app.post('/items/delete/:id', (req, res) => {
    const id = req.params.id;
    Item.findByIdAndDelete(id)
        .then(() => res.redirect('/'))
        .catch(err => console.log(err));
});