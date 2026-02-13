const express = require("express");
const router = express.Router();

// controllers
const {
    allarticle, addarticlepage, addarticle, updatearticlepage, updatearticle, deletearticlepage
} = require("../controllers/articleController");

const {
    allcategory, addcategorypage, addcategory, updatecategorypage, updatecategory, deletecategorypage
} = require("../controllers/categoryController");

const {
    login, adminlogin, logout, dashboard, settings, savesetting,
    alluser, adduserpage, adduser, updateuserpage, updateuser, deleteuserpage
} = require("../controllers/userController");

const { allcomment, commentstatus, deletecomment } = require("../controllers/commentController");

// middlewares
const isValid = require("../middelware/isValidation");
const uploads = require("../middelware/isMulter");
const isLogin = require('../middelware/isLogin');
const isAdmin = require("../middelware/isAdmin");
const isAuthorOrAdmin = require("../middelware/isAuthor");

// ================= LOGIN ROUTES =================
router.get("/", login);
router.post("/login", isValid.login, adminlogin);
router.get("/logout", isLogin, logout);
router.get("/dashboard", isLogin, dashboard);

// ================= SETTINGS =================
router.get("/setting", isLogin, isAdmin, settings);
router.post("/save-setting", isLogin, isAdmin, uploads.single("website_logo"), savesetting);

// ================= USER ROUTES =================
router.get("/user", isLogin, isAdmin, alluser);
router.get("/add-user", isLogin, isAdmin, adduserpage);
router.post("/add-user", isLogin, isAdmin, ...isValid.uservalidation, adduser);
router.get("/update-user/:id", isLogin, isAdmin, updateuserpage);
router.post("/update-user/:id", isLogin, isAdmin, ...isValid.userupdatevalidation, updateuser);
router.delete("/delete-user/:id", isLogin, isAdmin, deleteuserpage);

// ================= CATEGORY ROUTES =================
router.get("/category", isLogin, isAdmin, allcategory);
router.get("/add-category", isLogin, isAdmin, addcategorypage);
router.post("/add-category", isLogin, isAdmin, ...isValid.categoryvalidation, addcategory);
router.get("/update-category/:id", isLogin, isAdmin, updatecategorypage);
router.post("/update-category/:id", isLogin, isAdmin, ...isValid.categoryupdatevalidation, updatecategory);
router.delete("/delete-category/:id", isLogin, isAdmin, deletecategorypage);

// ================= ARTICLE ROUTES =================
router.get("/article", isLogin, isAuthorOrAdmin, allarticle);
router.get("/add-article", isLogin, isAuthorOrAdmin, addarticlepage);
router.post("/add-article", isLogin, uploads.single("image"), ...isValid.articlevalidation, isAuthorOrAdmin, addarticle);
router.get("/update-article/:id", isLogin, isAuthorOrAdmin, updatearticlepage);
router.post("/update-article/:id", isLogin, uploads.single("image"), ...isValid.articleupdatevalidation, isAuthorOrAdmin, updatearticle);
router.delete("/delete-article/:id", isLogin, isAuthorOrAdmin, deletearticlepage);

// ================= COMMENT ROUTES =================
router.get("/comment", isLogin, isAuthorOrAdmin, allcomment);
router.put("/comment-status/:id", isLogin,isAuthorOrAdmin ,commentstatus);
router.delete("/delete-comment/:id",isLogin,isAuthorOrAdmin,deletecomment);

// ================= PAGE NOT FOUND =================
router.use(isLogin, (req, res, next) => {
    res.status(404).render("admin/404", {
        layout: "admin/layout",
        message: "Page Not Found",
        role: req.role
    });
});

// ================= ERROR HANDLER =================
router.use(isLogin, (err, req, res, next) => {
    console.error(err.stack);
    const status = err.statusCode || 500;
    const view = status === 404 ? "admin/404" : "admin/500";
    res.status(status).render(view, {
        layout: "admin/layout",
        messages: err.message || "Something went wrong!",
        stack: err.stack,
        role: req.role
    });
});

module.exports = router;
