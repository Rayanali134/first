require("dotenv").config();
const express = require('express');
const app = express();
const cookieparser = require('cookie-parser');
const mongoose = require('mongoose');
const path = require("path");
const minifyHtml = require('express-minify-html');
const compression = require('compression');
const expressLayouts = require('express-ejs-layouts');

const adminRoutes = require("./routes/backend");
const frontendRoutes = require("./routes/frontend");

// middleware
app.use(express.json({limit:"10mb"}));
app.use(cookieparser());
app.use(express.urlencoded({ extended: true ,limit:"10mb"}));
app.use(express.static(path.join(__dirname, 'public'),{maxAge:"1d"}));
app.use(expressLayouts);
app.use(compression(
    level=9,
    threshold=6 * 1024
));

app.use( minifyHtml ({
    override:      true,
    htmlMinifier: {
        removeComments:            true,
        collapseWhitespace:        true,
        collapseBooleanAttributes: true,
        removeAttributeQuotes:     true,
        removeEmptyAttributes:     true,
        minifyJS:                  true
    }
}));


// view engine
app.set("layout", "layout");
app.set("view engine", "ejs");

// database
mongoose.connect(process.env.MONGO_URL)
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log("DB Error:", err));

// routes


app.get('/admin', (req, res, next) => {
    res.locals.layout = "admin/layout";
    next();
});

app.use("/admin", adminRoutes);
app.use("/", frontendRoutes);

const port = 3000;
app.listen(port, () => {
    console.log(`Server running on http://localhost:${port}`);
});
