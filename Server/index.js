const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const menuItems = [
    'cafe-latte',
    'cafe-mocha',
    'iced-coffee',
    'house-blend',
    'katsu-sandwich',
    'egg-sandwich',
    'ham-cheese',
    'bombay-sandwich',
    'chocolate-cake',
    'classic-vanilla-cake',
    'strawberry-shortcake',
    'matcha-layer-cake'
];

function authenticate(req, res, next){
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({error: 'Token required'})
    }
    const token = header.split(' ')[1];

    try{
        const payload = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = payload.id;
        next();
    }
    catch(err){
        res.status(401).json({error: 'Invalid or expired token'})
        console.error(err.message)
    }
}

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

app.post('/login', async (req, res) => {
    const {email, password} = req.body;

    if(!email || !password){
        return res.status(400).json({error: 'email and password are required'})
    }
    try{
        const [row] = await pool.query('SELECT * FROM users WHERE email = ?', [email]);
        const user = row[0]

        if (!user){
            return res.status(401).json({error: 'Invalid email or password'})
        }

        const match = await bcrypt.compare(password, user.password_hash)
        if (!match){
            return res.status(401).json({error: 'Invalid email or password'})
        }

        const token = jwt.sign({id: user.id}, process.env.JWT_SECRET, {expiresIn: '30mins'})
        res.json({token});
    }
    catch (err){
        console.error(err);
        res.status(500).json({error: 'Database error'})
    }
})

app.get('/me', authenticate, async (req, res) => {
    try{
        const [row] = await pool.query(
            'SELECT id, name, email, age FROM users WHERE id = ?', [req.userId]
        );
        if (row.length === 0){
            return res.status(404).json({error: 'User not found'})
        }
        res.json(row[0]);
    }
    catch (err){
        console.error(err);
        res.status(500).json({error: 'Database error'})
    }
})

app.put('/me', authenticate, async (req, res) => {
    const {name, age, email} = req.body;

    try{
        const [result] = await pool.query(
            'UPDATE users SET name = COALESCE(?, name), email = COALESCE(?, email), age = COALESCE(?, age) WHERE id = ?',
            [name ?? null, email ?? null, age ?? null, req.userId]
        );
        if (result.affectedRows === 0){
            return res.status(404).json({error: 'User not found'})
        }
        const [row] = await pool.query(
            'SELECT id, name, email, age FROM users WHERE id = ?',
            [req.userId]
        );
        res.json(row[0]);
    }
    catch(err){
        if (err.code === 'ER_DUP_ENTRY'){
            return res.status(409).json({error: "This email already exists"})
        }
        console.error(err);
        res.status(500).json({error: 'Database error'})
    }
})

app.delete('/me', authenticate, async (req, res) => {
    try {
        const [result] = await pool.query('DELETE FROM users WHERE id = ?', [req.userId]);
            if (result.affectedRows === 0){
                return res.status(404).json({error: 'User not found'})
            }
            res.status(204).send();
    }
    catch (err){
        console.error(err);
        res.status(500).json({error: 'Database error'})
    }
})

//Favourite

app.get('/favorites', authenticate, async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT id, item_key, created_at FROM favorites WHERE user_id = ? ORDER BY created_at DESC',
            [req.userId]
        );

        res.json(rows);
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Could not retrieve favorites' });
    }
});

app.post('/favorites', authenticate, async (req, res) => {
    const { item_key } = req.body;

    if (!menuItems.includes(item_key)) {
        return res.status(400).json({ error: 'Invalid menu item' });
    }

    try {
        const [result] = await pool.query(
            'INSERT INTO favorites (user_id, item_key) VALUES (?, ?)',
            [req.userId, item_key]
        );

        res.status(201).json({
            message: 'Added to favorites',
            id: result.insertId,
            item_key
        });
    }
    catch (err) {
        if (err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({
                error: 'Item is already in favorites'
            });
        }

        console.error(err);
        res.status(500).json({ error: 'Could not add favorite' });
    }
});

app.delete('/favorites/:id', authenticate, async (req, res) => {
    try {
        const [result] = await pool.query(
            'DELETE FROM favorites WHERE id = ? AND user_id = ?',
            [req.params.id, req.userId]
        );

        if (result.affectedRows === 0) {
            return res.status(404).json({
                error: 'Favorite not found'
            });
        }

        res.status(204).send();
    }
    catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Could not remove favorite' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
