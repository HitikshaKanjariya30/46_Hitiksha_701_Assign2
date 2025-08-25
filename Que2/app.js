const express = require('express');
const  session = require('express-session');
const  filestore = require('session-file-store')(session);
const PORT  = 8000;

const app = express();
app.use(express.static('public'));

app.use(function(req,res,next){
	console.log(req.method+"  " +req.url);
	next();
})


app.use(session({
    secret:'secret',
    resave:false,
    saveUninitialized:false,
    store:new  filestore({
        path:'./session-dir'
    })
}));

app.use(express.urlencoded({extended:false}));

app.post('/validate',function(request,response){

    var username  = request.body.username;
    var password = request.body.password;

    if(username && password)
    {
        request.session.loggedin = true;
        request.session.username = username;
        response.redirect('/home');
    }
    else{
        response.send("please enter username and password");
    }
});


app.get('/home',function(request,response){

    if(request.session.loggedin)
    {
        response.send("welcome  " +  request.session.username + "<br>" + request.session.id + 
            "!!!" + "<br><a href='./logout'>LOGOUT</a>");
    }
    else{
        response.redirect('/login.html');
    }

});


app.get('/logout',(req,res)=>{
    if(req.session.loggedin)
    {
        req.session.destroy(function(err){
            if(err)
            {
                return next(err);
            }
            else{
                res.clearCookie("connect.sid")
                res.redirect('/login.html');
            }

        });
    }
    else{
        res.redirect('/login.html');
    }
});
app.use((err,req,res,next)=>{
    console.log(err)
})

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});