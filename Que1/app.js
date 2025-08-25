const express = require('express');
const multer = require('multer');
const ejs = require('ejs');
const{body,validationResult}  = require('express-validator');
const path = require('path');
const fs = require('fs');
const { error } = require('console');

const app = express();
const port = 8000;

if(!fs.existsSync("uploads")) 
    fs.mkdirSync("uploads");

app.set('view engine','ejs');
app.set("views","./views");

app.use(express.urlencoded({extended : true}));
app.use(express.static('public'));
app.use("/uploads",express.static("uploads"));
app.use(express.json());

const session = require('express-session');

app.use(session({
  secret: 'my-secret-key', 
  resave: false,
  saveUninitialized: true
}));



const storage = multer.diskStorage({
    destination:(req,file,cb) => {
        if(file.mimetype !== "image/png")
        { return cb(new Error("invalid file type"))}
        cb(null,"./uploads");
    } ,
    filename:(req,file,cb) =>{
         cb(null,Date.now() + "_" + file.originalname.replace(/\s+/g,"_"))
        }

    });

    app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError || err.message === "invalid file type") {
    return res.render('user_register', {
      errors: { profilepic: { msg: err.message } },
      formData: req.body
    });
  }
  next(err);
});

const upload = multer({storage:storage});
// var upload1 = multer({storage,
//     limits:{filesize:2 * 1024 *1024}});

app.get('/register',(req,res)=>{
    res.render('user_register',{errors:{},formData:{}});
});

app.post('/register',
    upload.fields([{name:'profilepic'},{name:'otherpic'}]),
    body('username').notEmpty().withMessage('username is required'),
      body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('confirmPassword').custom((value, { req }) => value === req.body.password).withMessage('Passwords do not match'),
    body('email').isEmail().withMessage('Invalid email'),
    body('gender').isIn(['female', 'male']).withMessage('Please select a gender'),
    body('hobbies').custom(value => {if (!value) return false;
        if (Array.isArray(value)) return value.length > 0;
        return typeof value === 'string' && value.trim() !== '';
    })
  .withMessage('Select at least one hobby')
,

    (req, res) => {
        const errors = validationResult(req);
        const formData = req.body;
        if (!errors.isEmpty()) {
            return res.render('user_register', { errors: errors.mapped(), formData });
        }
        const profilePicPath = req.files.profilepic[0].path;
        const otherPicsPaths = req.files.otherpic.map(file => file.path);
           req.session.userData = { formData, profilePicPath, otherPicsPaths };

        res.render('display', { formData, profilePicPath, otherPicsPaths });    
    }
);

app.get('/display', (req, res) => {
  const { userData } = req.session;
  if (!userData) return res.redirect('/register');

  res.render('display', {
    formData: userData.formData,
    profilePicPath: userData.profilePicPath,
    otherPicsPaths: userData.otherPicsPaths
  });
});

app.listen(port,()=>{
    console.log(`app is running on http://localhost:${port}`);
})

