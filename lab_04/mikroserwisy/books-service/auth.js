const jwt = require('jsonwebtoken');

const JWT_SECRET = 'tajny_klucz';

function authenticateToken(req, res, next){
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token){
        return res.status(401).json({error: 'Brak tokena autoryzacyjnego'});
    }

    jwt.verify(token, JWT_SECRET, (err, userPayLoad) => {
        if (err){
            return res.status(403).json({error: 'Token nieprawidlowy lub wygasl'});
        }
        req.user = userPayLoad;
        next();
    });
}

module.exports = authenticateToken;