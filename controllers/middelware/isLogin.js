const jwt = require("jsonwebtoken");

const isLogin = (req, res, next) => {
    const token = req.cookies.token;

    if (!token) {
        return res.redirect("/admin");
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        req.role = decoded.role;
        req.fullname = decoded.name;
        req.userId = decoded.id; // future use (optional)

        next(); // ✅ logged in
    } catch (error) {
        // ❌ invalid / expired token
        return res.redirect("/admin");
    }
};

module.exports = isLogin;
