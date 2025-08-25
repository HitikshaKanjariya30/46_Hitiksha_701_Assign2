const jwt = require("jsonwebtoken");

function verifyToken(req,res,next)
{
    var token = req.get("Authorization");
    token = token.split(" ")[1];  //bearer token

    if(!token)
    {
        return res.status(401).send("acces denied. no toekn provied")
    }
    try{

        const decoded = jwt.verify(token,process.env.SECRET)
        req.employee = decoded;
        next();
    }
    catch(err)
    {
        return res.status(401).send("not valid")
    }
}
 module.exports = {verifyToken};