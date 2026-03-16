/*
Author: Harsh Bhanushali
Date: 10/28/2024
Description: This is a js which is connected to todolist.sqlite database. It has login menu where the data in users table is fetched,data is added using create account.It has all the basic function of ToDoList app like add a task,check complete/incomplete task,mark it complete using tasks table.
*/
const readline = require('readline');
const sqlite3 = require('sqlite3').verbose();

const dbPath = './database/todolist.sqlite';
const dbDir = './database';

// Connect to SQLite database
const db = new sqlite3.Database(dbPath, (err) => {
    if (err) {
        console.error('Error connecting to SQLite database:', err.message);
    } 
});



// to show the To-Do list menu for a logged-in user
function showTodoMenu(user_id) {
    console.log("\nToDo Menu:");
    console.log("1. View All Tasks");
    console.log("2. View Incomplete Tasks");
    console.log("3. View Complete Tasks");
    console.log("4. Add Task");
    console.log("5. Mark Task as Completed");
    console.log("6. Log Out");

    rl.question("> ", (option) => {
        switch (option) {
            case '1':
                viewAllTasks(user_id);
                break;
            case '2':
                viewIncompleteTasks(user_id);
                break;
            case '3':
                viewCompleteTasks(user_id);
                break;
            case '4':
                rl.question("Enter task description: ", (task_desc) => {
                    addTask(user_id, task_desc); 
                });
                break;
            case '5':
                rl.question("Enter task ID to mark as completed: ", (task_id) => {
                    markTaskCompleted(user_id, task_id);
                });
                break;
            case '6':
                showMenu();
                break;
            default:
                console.log("Invalid option, please try again.");
                showTodoMenu(user_id);
                break;
        }
    });
}

//to see all the tasks for the user
function viewAllTasks(user_id) {
    db.all(`SELECT * FROM tasks WHERE user_id = ?`, [user_id], (err, rows) => {
        if (err) {
            console.error("Error fetching tasks:", err.message);
        } else if (rows.length === 0) {
            console.log("***********************************");
            console.log("You have no tasks.");
            console.log("***********************************");
        } else {
            console.log("\nAll Tasks:");
            rows.forEach((row) => {
                console.log("***********************************");
                console.log(`ID: ${row.task_id}, Task: ${row.task_desc}, Status: ${row.is_complete ? 'Complete' : 'Incomplete'}`);
                console.log("***********************************");
            });
        }
        showTodoMenu(user_id);
    });
}
//to see the incomplete taks for the user
function viewIncompleteTasks(user_id) {
    db.all(`SELECT * FROM tasks WHERE user_id = ? AND is_complete = 0`, [user_id], (err, rows) => {
        if (err) {
            console.error("Error fetching incomplete tasks:", err.message);
        } else if (rows.length === 0) {
            console.log("***********************************");
            console.log("You have no incomplete tasks.");
            console.log("***********************************");
        } else {
            console.log("\nIncomplete Tasks:");
            rows.forEach((row) => {
                console.log("***********************************");
                console.log(`ID: ${row.task_id}, Task: ${row.task_desc}`);
                console.log("***********************************");
            });
        }
        showTodoMenu(user_id);
    });
}
// to see all the completed tasks for the user
function viewCompleteTasks(user_id) {
    db.all(`SELECT * FROM tasks WHERE user_id = ? AND is_complete = 1`, [user_id], (err, rows) => {
        if (err) {
            console.error("Error fetching completed tasks:", err.message);
        } else if (rows.length === 0) {
            console.log("***********************************");
            console.log("You have no completed tasks.");
            console.log("***********************************");
        } else {
            console.log("\nCompleted Tasks:");
            rows.forEach((row) => {
                console.log("***********************************");
                console.log(`ID: ${row.task_id}, Task: ${row.task_desc}`);
                console.log("***********************************");
            });
        }
        showTodoMenu(user_id);
    });
}

//  to add a new task for  user
function addTask(user_id, task_desc) {
    db.run(`INSERT INTO tasks (user_id, task_desc, is_complete) VALUES (?, ?, ?)`, [user_id, task_desc, 0], function (err) {
        if (err) {
            console.error("Error adding task:", err.message);
        } else {
            console.log("***********************************");
            console.log("Task added successfully");
            console.log("***********************************");
        }
        showTodoMenu(user_id);
    });
}

// to mark a task as completed
function markTaskCompleted(user_id, task_id) {
    db.run(`UPDATE tasks SET is_complete = 1 WHERE task_id = ? AND user_id = ?`, [task_id, user_id], function (err) {
        if (err) {
            console.error("Error marking task as completed:", err.message);
        } else if (this.changes === 0) {
            console.log("Task not found or does not belong to you.");
        } else {
            console.log("***********************************");
            console.log("Task marked as completed.");
            console.log("***********************************");
        }
        showTodoMenu(user_id);
    });
}

// terminal input and output
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
});

// display login main menu options
function showMenu() {
    console.log("\n--- To do list ---");
    console.log("1. Create Account");
    console.log("2. Login");
    console.log("3. Exit");

    rl.question("Choose an option: ", (choice) => {
        if (choice === '1') {
            console.log("***********************************");
            rl.question("Enter username: ", (username) => {
                createAccount(username);
                showMenu(); 
                console.log("***********************************");
            });
        } else if (choice === '2') {
            console.log("***********************************");
            rl.question("Enter username: ", (username) => {
                login(username);
                console.log("***********************************");
            });
        } else if (choice === '3') {
            exitApp();
        } else {
            console.log("Invalid choice. Please try again.");
            showMenu();
        }
    });
}

// to create a new user account
function createAccount(username) {
    db.run(`INSERT INTO users (username) VALUES (?)`, [username], function (err) {
        if (err) {
            console.error("Error creating account:", err.message);
        } else {
            console.log(`Account created for ${username}`);
        }
    });
}

// to log in with an existing user account
function login(username) {
    db.get(`SELECT * FROM users WHERE username = ?`, [username], (err, row) => {
        if (err) {
            console.error("Error during login:", err.message);
        } else if (row) {
            console.log(`Welcome back, ${username}!`);
            const user_id = row.user_id; 
            showTodoMenu(user_id);
        } else {
            console.log("Invalid username.");
        }
    });
}

// exit the application
function exitApp() {
    db.close((err) => {
        if (err) {
            console.error("Error closing database:", err.message);
        } else {
            console.log("Database connection closed.");
        }
    });
    rl.close();
}


showMenu();
