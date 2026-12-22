const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
    res.json({message: 'Portal API is running '});
})

app.post('/register', async (req, res) => {
    const {name, age, email, password} = req.body;

    if (!name || !email || !age || !password) {
        return res.status(400).json({error: 'name, email, age and password are required'});
    }

    try {
        const passwordHash = await bcrypt.hash(password, 10);
        const [result] = await pool.query('INSERT INTO users (name, email, age, password_hash) VALUES (?,?,?,?)',
            [name, email, age, passwordHash]
        );
        res.status(201).json({id: result.insertId, name, email, age});
    }
    catch(err) {
        if (err.code === 'ER_DUP_ENTRY'){
            return res.status(409).json({error: 'This email already exists'})
        }
        console.error(err);
        res.status(500).json({ error: 'Database error'})
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
