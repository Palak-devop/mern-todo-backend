require('dotenv').config();

const fs = require('fs');
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const TodoModel = require('./models/Todo');

const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = fs.existsSync('/run/secrets/mongo_uri')
    ? fs.readFileSync('/run/secrets/mongo_uri', 'utf8').trim()
    : process.env.MONGO_URI;

app.get('/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

mongoose.connect(MONGO_URI)
    .then(() => {
        console.log('MongoDB connected successfully');

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server listening on port ${PORT}`);
        });
    })
    .catch((err) => {
        console.error('MongoDB connection failed:', err.message);
        process.exit(1);
    });

app.post('/add', async (req, res) => {
    try {
        const result = await TodoModel.create({ task: req.body.task });
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.get('/get', async (req, res) => {
    try {
        const result = await TodoModel.find();
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/edit/:id', async (req, res) => {
    try {
        const result = await TodoModel.findByIdAndUpdate(
            req.params.id,
            { done: true },
            { new: true }
        );
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.put('/update/:id', async (req, res) => {
    try {
        const result = await TodoModel.findByIdAndUpdate(
            req.params.id,
            { task: req.body.task },
            { new: true }
        );
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.delete('/delete/:id', async (req, res) => {
    try {
        const result = await TodoModel.findByIdAndDelete(req.params.id);
        res.json(result);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});
