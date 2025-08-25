const express = require("express");
const session = require("express-session");
// const RedisStore  = require("connect-redis").default;
const {RedisStore}  = require("connect-redis");
const Redis = require("ioredis");
const bodyParser =  require("body-parser");

const app = express();
const redisClient = new Redis();



app.use(
    session({
        store:new RedisStore({ client:redisClient}),
        secret:"mysecretkey",
        resave:false,
        saveUninitialized:false,

    })
);


app.use(bodyParser.urlencoded({extended:true}));

const user = {username:"admin",password:"1234"};

app.get("/",(req,res)=>{

    if(req.session.user){
        res.send(`welcome back,${req.session.user}! <a href='/logout'>LOGOUT</a>`);

    }
    else
    {
        res.send(`<h2>Login</h2>
            <form method="POST" action="/login">
            <input type="text" name="username" placeholder="USERNAME">
            <input type="password" name="password" placeholder="PASSWORD">
            <button type="submit">LOGIN</button>
            </form> `);
    }
});

app.post("/login",(req,res)=>{

    const {username,password} = req.body;

    if(username === user.username && password=== user.password){
        req.session.user = username;
        res.redirect("/");
    }
    else{
        res.send("Invalid username or password. <a href='/'>Try again</a>");
    }
});

app.get("/logout",(req,res)=>{
    req.session.destroy((err)=>{
        if(err) 
            console.log(err);
        res.redirect("/");
    });
});


app.listen(8000,()=>{
    console.log("server running on http://localhost:8000");
});
