const categoryModel = require("../models/Category");
const newsModel = require("../models/News");
const fs = require("fs");
const path = require("path");
const throwError = require("../views/utils/error");
const { validationResult } = require("express-validator");
/* =======================
   ALL ARTICLES
======================= */
const allarticle = async (req, res, next) => {
  try {
    let articles = [];

    if (req.role === "admin") {
      articles = await newsModel.find()
        .populate("category", "name")
        .populate("author", "fullname");
    } 
    else if (req.role === "author") {
      articles = await newsModel.find({ author: req.userId })
        .populate("category", "name")
        .populate("author", "fullname");
    }

    res.render("admin/aticles", {
      layout: "admin/layout",
      role: req.role,
      articles
    });

  } catch (err) {
    next(err);
  }
};

/* =======================
   ADD ARTICLE PAGE
======================= */
const addarticlepage = async (req, res, next) => {
  try {
    const category = await categoryModel.find();

    res.render("admin/aticles/create", {
      layout: "admin/layout",
      role: req.role,
      category,
      errors: []
    });

  } catch (err) {
    next(err);
  }
};

/* =======================
   ADD ARTICLE
======================= */
const addarticle = async (req, res, next) => {
  try {
    if (!req.file) {
      throw throwError("Image is required", 400);
    }
    const error = validationResult(req);
    if (!error.isEmpty()) {
      const category = await categoryModel.find();  
      return res.render("admin/aticles/create", {
        layout: "admin/layout",
        role: req.role,
        category,
        errors: error.array()
      });
    }
    const { title, content, category } = req.body;

    const article = new newsModel({
      title,
      content,
      category,
      author: req.userId,
      image: req.file.filename
    });

    await article.save();
    res.redirect("/admin/article");

  } catch (err) {
    next(err);
  }
};

/* =======================
   UPDATE ARTICLE PAGE
======================= */
const updatearticlepage = async (req, res, next) => {
  try {
    const article = await newsModel
      .findById(req.params.id)
      .populate("category", "name")
      .populate("author", "fullname");

    if (!article) {
      throw throwError("Article not found", 404);
    }

    if (req.role === "author" && article.author._id.toString() !== req.userId) {
      throw throwError("Unauthorized Access", 403);
    }

    const categories = await categoryModel.find();

    res.render("admin/aticles/update", {
      layout: "admin/layout",
      role: req.role,
      article,
      categories,
      errors: []
    });

  } catch (err) {
    next(err);
  }
};

/* =======================
   UPDATE ARTICLE
======================= */
const updatearticle = async (req, res, next) => {
  try {
    const article = await newsModel.findById(req.params.id);

    if (!article) {
      throw throwError("Article not found", 404);
    }
    const error = validationResult(req);
    if(!error.isEmpty()){
      const categories = await categoryModel.find();
      return res.render("admin/aticles/update", {
        layout: "admin/layout",
        role: req.role,
        article:req.body,
        categories,
        errors: error.array()
      });
    }
    if (req.role === "author" && article.author.toString() !== req.userId) {
      throw throwError("Unauthorized Access", 403);
    }

    const { title, description, content, category } = req.body;

    article.title = title;
    article.description = description;
    article.content = content;
    article.category = category;

    if (req.file) {
      const imagePath = path.join(__dirname, "../public/uploads", article.image);
      if (fs.existsSync(imagePath)) 
        fs.unlinkSync(imagePath);
      article.image = req.file.filename;
    }

    await article.save();
    res.redirect("/admin/article");

  } catch (err) {
    next(err);
  }
};

/* =======================
   DELETE ARTICLE
======================= */
const deletearticlepage = async (req, res, next) => {
  try {
    const article = await newsModel.findById(req.params.id);

    if (!article) {
      throw throwError("Article not found", 404);
    }

    if (req.role === "author" && article.author.toString() !== req.userId) {
      throw throwError("Unauthorized Access", 403);
    }

    const imagePath = path.join(__dirname, "../public/uploads", article.image);
    if (fs.existsSync(imagePath)) fs.unlinkSync(imagePath);

    await newsModel.findByIdAndDelete(req.params.id);
    res.json({ success: true });

  } catch (err) {
    next(err);
  }
};

module.exports = {
  allarticle,
  addarticlepage,
  addarticle,
  updatearticlepage,
  updatearticle,
  deletearticlepage
};
