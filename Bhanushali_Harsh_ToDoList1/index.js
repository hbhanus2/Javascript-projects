/*
Author: Harsh Bhanushali
Date: 10/28/2024
Description: This is a js which is connected to todolist.sqlite database. It has login menu where the data in users table is fetched,data is added using create account.It has all the basic function of ToDoList app like add a task,check complete/incomplete task,mark it complete using tasks table.
*/
const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cookieParser = require('cookie-parser');
const { create } = require('express-handlebars');  // Updated import for express-handlebars v6
const path = require('path');

const app = express();
const PORT = 8080;

// Initialize Handlebars
const hbs = create({});

// Database setup
const dbDir = './database';
const db = new sqlite3.Database('./database/todolist.sqlite', (err) => {
    if (err) console.error('Error connecting to SQLite database:', err.message);
});

// Middleware
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());

// Set up Handlebars
app.engine('handlebars', hbs.engine);  // Use the engine from the create instance
app.set('view engine', 'handlebars');
app.set('views', path.join(__dirname, 'views'));

// Routes
// Home route for login
app.get('/', (req, res) => {
    res.render('home');
});

// Registration page
app.get('/register', (req, res) => {
    res.render('register');
});

// Handle login
app.post('/login', (req, res) => {
    const { username } = req.body;
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
        if (row) {
            res.cookie('username', username);
            res.redirect('/tasks');
        } else {
            res.send("No such user");
        }
    });
});

// Handle registration
app.post('/register', (req, res) => {
    const { username } = req.body;
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, row) => {
        if (row) {
            res.send("Username already exists");
        } else {
            db.run('INSERT INTO users (username) VALUES (?)', [username], function (err) {
                if (err) {
                    res.send("Error creating user");
                } else {
                    res.send("User created");
                }
            });
        }
    });
});

// Task page (display tasks)
app.get('/tasks', (req, res) => {
    const username = req.cookies.username;
    if (!username) return res.redirect('/');
    
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
        if (user) {
            db.all('SELECT * FROM tasks WHERE user_id = ?', [user.user_id], (err, tasks) => {
                res.render('tasks', { username, tasks });
            });
        } else {
            res.redirect('/');
        }
    });
});

// Add new task
app.post('/add_task', (req, res) => {
    const { task_desc } = req.body;
    const username = req.cookies.username;
    
    db.get('SELECT * FROM users WHERE username = ?', [username], (err, user) => {
        db.run('INSERT INTO tasks (user_id, task_desc, is_complete) VALUES (?, ?, 0)', [user.user_id, task_desc], (err) => {
            res.redirect('/tasks');
        });
    });
});

// Mark task as completed
app.post('/complete_task', (req, res) => {
    const { task_id } = req.body;
    db.run('UPDATE tasks SET is_complete = 1 WHERE task_id = ?', [task_id], (err) => {
        res.redirect('/tasks');
    });
});

// Logout
app.get('/logout', (req, res) => {
    res.clearCookie('username');
    res.redirect('/');
});

app.listen(PORT, () => {
   
});