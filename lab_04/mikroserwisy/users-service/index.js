const express = require('express');
const {sequelize, User} = require("./database")
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = 3003;
const JWT_SECRET = 'tajny_klucz';

app.use(express.json())

app.post("/api/register", async(req, res) => {
    try {
        const {email, password} = req.body;
        if (!email || !password) {
            return res.status(400).json({error: "Nie podano email lub hasla"});
        }
        const hashedPassword = await bcrypt.hash(password, 10)
        const newUser = await User.create({email, password: hashedPassword});
        res.status(201).json({id: newUser.id});
    } catch (err) {
        console.error(err);
        res.status(500).json({error: "Nie udalo sie zarejestrowac uzytkownika"});
    }
});

app.post("/api/login", async(req, res) => {
    try {
        const {email, password} = req.body;
        if (!email || !password) {
            return res.status(400).json({error: "Nie podano email lub hasla"});
        }
        const user = await User.findOne({where: {email}})
        if (!user) {
            return res.status(404).json({error: "Nie znaleziono uzytkownika"});
        }
        const isPasswordCorrect = await bcrypt.compare(password, user.password);
        if (!isPasswordCorrect) {
            return res.status(401).json({error: "Nie poprawne haslo uzytkownika"});
        }
        const token = jwt.sign({userId: user.id, email: user.email}, JWT_SECRET, {expiresIn: '1h'});
        res.status(200).json({token})
    } catch (err) {
        res.status(500).json({error: "Nie udalo sie zalogowac uzytkownika"})
    }
});


sequelize.sync().then(() => {
    console.log("Baza danych users.db gotowa");
    app.listen(PORT, () => {
        console.log(`Users service dziala na http://localhost:${PORT}`)
    });
});