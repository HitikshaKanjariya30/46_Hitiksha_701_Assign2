const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
 const cors = require('cors');
require("dotenv").config()

const { signToken } = require('./libs/jwt');
const { verifyToken } = require('./middleware/jwt');

const Employee = require('./models/Employee');
const Leave = require('./models/Leave');

const port = 5000;
const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use(express.urlencoded({extended:true}));


mongoose.connect("mongodb://localhost:27017/erpdb") 
.then(()=> console.log("mongodb connected"))
.catch(err => console.log(err));

app.post('/login',async(req,res)=>{

    const{email,password} = req.body;
    const employee = await  Employee.findOne({email,password});

   if(!employee){
    return res.status(401).send("Invalid email or password");
   }

   const isMatch = bcrypt.compare(password,employee.password);

   if(!isMatch){
    return res.status(401).send("Invalid email or password");
   }


   const token = signToken(employee);
   res.json({token});

});

app.get("/profile",verifyToken,async (req,res)=>{
    const employee = await Employee.findById(req.employee.id);
      if (!employee) return res.status(404).send("Employee not found");
     res.json({ name: employee.name, salary: employee.salary });
});


app.post('/leave', verifyToken, async (req, res) => {
  const { date, reason } = req.body;

  const leave = new Leave({
    employee: req.employee.id,
    date: req.body.date,
    reason: req.body.reason
  });

  await leave.save();
    res.send("Leave applied");
});

app.get('/leave', verifyToken, async (req, res) => {
  const leaves = await Leave.find({ employee: req.employee.id });
  res.json(leaves);
});

app.post('/logout',(req,res)=>{

      res.json({ message: "Logged out (remove token from client)" });
});


app.listen(port,()=>{
    console.log(`app listening on http://localhost:${port}`);
})