const express = require('express');
const {sequelize, Order} = require("./database")
const authenticateToken = require('./auth')

const app = express();
const PORT = 3002;

app.use(express.json())

app.get("/api/orders/:userId", async(req, res) => {
    try {
        const orders = await Order.findAll({
            where: {userId: req.params.userId}
        });
        res.json(orders);
    } catch (err) {
        res.status(500).json({error: "Nie udalo sie pobrac zamowien uzytkownika"});
    }
});

app.post("/api/orders", authenticateToken, async(req, res) => {
    try {
        const {userId, bookId, quantity} = req.body;
        if (!userId || !bookId || !quantity) {
            return res.status(400).json({error: "Nie podano userID, bookID lub quantity"});
        }
        const bookResponse = await fetch(`http://localhost:3001/api/books/${bookId}`);
        if (!bookResponse.ok) {
            return res.status(500).json({error: "Ksiazka o podanym bookId nie istnieje"});
        }
        const newOrder = await Order.create({userId, bookId, quantity});
        res.status(201).json({id : newOrder.id});
    } catch (err) {
        res.status(500).json({error: "Nie udalo sie dodac zamowienia"});
    }
});

app.delete("/api/orders/:orderId", authenticateToken, async(req, res) => {
    try {
        const deletedCount = await Order.destroy({
            where: {id: req.params.orderId}
        });
        
        if (deletedCount == 0) {
            return res.status(404).json({error: "Nie udalo sie usunac zamowienia"})
        }
        res.json({message: "Udalo sie usunac zamowienie"});
    } catch(err) {
        res.status(500).json({error: "Nie udalo sie usunac zamowienia"});
    }
});

app.patch("/api/orders/:orderId", authenticateToken, async(req, res) => {
    try {
        const {quantity} = req.body;
        if (typeof(quantity) !== "number" || quantity <= 0) {
            return res.status(400).json({error: "Nie poprawna wartosc quantity"});
        }
        const order = await Order.findByPk(req.params.orderId)
        if (!order) {
            return res.status(404).json({error: "Nie znaleziono zamowienia"});
        }
        await order.update({quantity})
        res.json(order)
    } catch (err) {
        res.status(500).json({error: "Nie udalo sie zaktualizowac zamowienia"})
    }
})

sequelize.sync().then(() => {
    console.log("Baza danych orders.db gotowa");
    app.listen(PORT, () => {
        console.log(`Orders service dziala na http://localhost:${PORT}`)
    });
});