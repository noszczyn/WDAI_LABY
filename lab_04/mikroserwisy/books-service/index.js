const express = require('express');
const {sequelize, Book} = require("./database")
const authenticateToken = require('./auth')

const app = express();
const PORT = 3001;

app.use(express.json())

app.get('/api/books', async(req, res) => {
    try {
        const books = await Book.findAll();
        res.json(books);
    } catch (err){
        res.status(500).json({error: "Blad serwer"});
    }
});

app.get('/api/books/:bookId', async(req, res) => {
    try {
        const book = await Book.findByPk(req.params.bookId);
        if (!book){
            return res.status(404).json({error: "Nie znaleziono ksiazki"});
        }
        res.json(book);
    } catch (err) {
        res.status(500).json({error: "Blad serwera"});
    }
});

app.post('/api/books', authenticateToken, async(req,res) => {
    try {
        const {title, author, year} = req.body;

        if (!title || !author || !year) {
            return res.status(400).json({error: "Nie podano tytulu, autora lub roku"});
        }

        const newBook = await Book.create({title, author, year});
        res.status(201).json({id: newBook.id });

    } catch (err){
        res.status(500).json({error: "Nie udalo sie dodac ksiazki"});
    }
});

app.delete('/api/books/:bookId', authenticateToken, async(req,res) => {
    try {
        const deletedCount = await Book.destroy({
            where: {id: req.params.bookId}
        });

        if (deletedCount == 0){
            return res.status(500).json({error: "Nie udalo sie znalezc ksiazki"});
        }
        res.json({message: "Udalo sie usunac ksiazki"});
    } catch (err) {
        res.status(500).json({error: "Nie udalo sie usunac ksiazki"});
    }
});

sequelize.sync().then(() => {
    console.log("Baza danych books.db gotowa");
    app.listen(PORT, () => {
        console.log(`Books service dziala na http://localhost:${PORT}`)
    });
});