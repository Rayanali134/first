const jwt = require("jsonwebtoken");

const isLogin = (req, res, next) => {
    try {

        const token = req.cookies.token;

        if (!token) {
            return res.redirect("/admin");
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // request me data save
        req.userId = decoded.id;
        req.fullname = decoded.name;
        req.role = decoded.role;

        next();

    } catch (err) {
        res.clearCookie("token");
        return res.redirect("/admin");
    }
};

module.exports = isLogin;
