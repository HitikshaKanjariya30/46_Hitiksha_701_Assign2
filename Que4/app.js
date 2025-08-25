const express = require('express');
const mongoose = require('mongoose');
const Employee = require('./models/Employee');
const bcrypt = require('bcrypt');
const session = require('express-session');
const nodeemailer = require('nodemailer');
const port = 3000;

const ADMINUSER = "admin";
const ADMINPASS = "1234";

const app = express();

app.use(express.urlencoded({extended:true}));

app.use(session({
    secret:'mysecretkey',
    resave:false,
    saveUninitialized:false
}));


app.set("view engine","ejs");
app.set("views","views");

mongoose.connect("mongodb://localhost:27017/erpdb") 
.then(()=> console.log("mongodb connected"))
.catch(err => console.log(err));



app.get('/login',(req,res)=>{
    res.render('login',{ error:null});
});

app.post('/login',(req,res)=>{

    const{name,password} = req.body;

    if(name ===  ADMINUSER && password === ADMINPASS)
    {
        req.session.isAuth = true;
        res.redirect("/employee");
    }
    else{
        res.send("Invalid login!!!");
    }
});

app.get('/logout',(req,res)=>{

    req.session.destroy(err=>{
        if(err)  throw err;
        res.redirect("/login");
    })

});


function isAuth(req,res,next){
    if(req.session.isAuth){
        next();
    } else {
        res.redirect("/login");
    }
}

app.get("/employee",isAuth,async (req,res)=>{
    const employees = await Employee.find();
    res.render("employee",{employees});
});

app.get("/employee/add",(req,res)=>{
    res.render("add");
});

app.post("/employee/add",async(req,res)=>{

    const {name,email,password,basesalary} = req.body;

    const empId = "EMP" + Math.floor(Math.random() * 10000);
    const hashedpassword = await bcrypt.hash(password,10);
    const totalsalary = basesalary * 1.1;


    const newEmp = new Employee({
        empId,
        name,
        email,
        password:hashedpassword,
        salary:totalsalary
    });

   await newEmp.save();

   const testaccount = await nodeemailer.createTestAccount();

   let transporter = nodeemailer.createTransport({
    host: "smtp.ethereal.email",
    port:587,
    secure:false,
    auth:{
        user:testaccount.user,
        pass:testaccount.pass
    }
   });

   let info = await transporter.sendMail({
    from:"ERP system <hello@erp.com>",
    to:email,
    subject:"welcome to ERP",
    text:`hello ${name}, your employee Id:${empId} and salary:${totalsalary}`
   });

    console.log("Message sent: %s", info.messageId);
   console.log("Preview URL: %s", nodeemailer.getTestMessageUrl(info));

    res.redirect("/employee"); 
});

app.get("/employee/edit/:id",async(req,res)=>{
    const emp = await Employee.findById(req.params.id);
    res.render("edit",{emp});
});

app.post("/employee/update/:id",async(req,res)=>{

    const {name,email,salary} = req.body;

    const totalsalary = salary * 1.1;


    await Employee.findByIdAndUpdate(req.params.id,{
        name,
        email,
        salary:totalsalary
    });
    res.redirect("/employee"); 
});

app.get("/employee/delete/:id",async (req,res)=>{
   await Employee.findByIdAndDelete(req.params.id);
    res.redirect("/employee");
});

app.listen(port,()=>{
    console.log(`app listening on http://localhost:3000`);
})