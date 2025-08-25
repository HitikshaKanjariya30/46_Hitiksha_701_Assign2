const jwt = require("jsonwebtoken");
const secretKey = process.env.SECRET  || "defaultSecretkey";

function signToken(employee)
{
    const token = jwt.sign({id:employee._id,email:employee.email},
        secretKey,{algorithm:"HS256",expiresIn:"3600s"});
    return token;

}

module.exports = {signToken};