/*
Author:Harsh Bhanushaku
Date: 10/16/2024
Description: this is an express server to handle requests from index.html and perform various tasks like math,8 ball response,saying Hi after fetching first and last name and load image.It parses incoming data and sends back required response
PORT: 8080
*/
const express = require('express');
const path = require('path');
const app = express();
const port = 8080;

// to parse the data
app.use(express.urlencoded({ extended: true }));

// path to html file
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

//to  /greet
app.get('/greet', (req, res) => {
    const fname = req.query.fname; 
    const lname = req.query.lname; 
    // to send hello back to the html
    res.send(`Hello ${fname} ${lname}, enjoy my server!`);
});

//to handle  /math
app.post('/math', (req, res) => {
    const { op1, op2, operator } = req.body;
    let result;

    // Perform the math operation based on the operator
    switch (operator) {
        case '+':
            result = Number(op1) + Number(op2);
            break;
        case '-':
            result = Number(op1) - Number(op2);
            break;
        case '*':
            result = Number(op1) * Number(op2);
            break;
        case '/':
            result = Number(op1) / Number(op2);
            break;
        default:
            return res.status(400).send('Invalid operator');
    }

    // to send back the result
    res.send(`The result of ${op1} ${operator} ${op2} is ${result}.`);
});

// to handle /magicball
app.post('/magicball', (req, res) => {
    const responses = [
        "It is certain", "Reply hazy, try again", "Don’t count on it", "It is decidedly so", "Ask again later", "My reply is no", "Without a doubt", "Better not tell you now", "My sources say no", "Yes definitely", "Cannot predict now", "Outlook not so good", "You may rely on it", "Concentrate and ask again", "Very doubtful", "As I see it, yes", "Most likely", "Outlook good", "Yes",
        "Signs point to yes"
    ];
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    res.send(`Magic 8-Ball says: ${randomResponse}`);
});

// to handle /getpicture
app.get('/getpicture', (req, res) => {
    const  category = req.query.category;
    const pwidth =req.query.pwidth;
    const pheight  = req.query.pheight;
   
    const imageUrl = `https://loremflickr.com/g/${pwidth}/${pheight}/${category}`;
    res.send(`<img src ="${imageUrl}"alt="${category}image">`);
});

// starting the server
app.listen(port, () => {
    console.log(`Server is running at http://localhost:${port}`);
});
