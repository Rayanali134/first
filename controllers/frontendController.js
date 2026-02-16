const mongoose = require("mongoose");

const categoryModel = require("../models/Category");
const commentModel = require("../models/Comment");
const newsModel = require("../models/News");
const userModel = require("../models/User");
const paginate=require("../views/utils/isPagination")
const throwError=require("../views/utils/error")
/* ================= HOME ================= */
const index = async (req, res) => {
  const paginatenews = await paginate(
  newsModel,
  {},
  req.query,
  {
    populate: [
      { path: "category", select: "name slug" },
      { path: "author", select: "fullname" }
    ],
    sort:{createdAt:-1}
  }
);


  
  // res.json(paginatenews )
  res.render("index", { paginatenews, query: req.query });
};

/* ================= CATEGORY ================= */
const category = async (req, res,next) => {
  const category = await categoryModel.findOne({
    slug: req.params.slug
  });

  if (!category) {
   return next(throwError("Category not found", 404));

  }
  const paginatenews=await paginate(newsModel,{ category: category._id},req.query,{
     populate:[
       {path:"category",select:"name slug"},
       {path:"author",select:"fullname"}
      ],
      sort:{createdAt:-1}
  })

  res.render("category", { paginatenews, category, query: req.query });
};

/* ================= SINGLE ================= */
const singlearticle = async (req, res,next) => {
  const Singlenews = await newsModel.findById(req.params.id)
    .populate("author", "fullname")
    .populate("category", { name: 1, slug: 1 });

  if (!Singlenews) {
   
    return next(throwError("Article not found", 404));

  }
 const comments=await commentModel.find({article:req.params.id, status:"approved"}).sort({createdAt:-1})
  
   res.render("single", { Singlenews,comments });
};

/* ================= SEARCH ================= */
const search = async (req, res) => {
  const keyword = req.query.search;

if (!keyword || keyword.trim() === "") {
  return res.redirect("/");
}


  const paginatenews = await paginate(
    newsModel,
    {
      $or: [
        { title: { $regex: keyword, $options: "i" } },
        { content: { $regex: keyword, $options: "i" } }
      ]
    },
    req.query,
    {
      populate: [
        { path: "category", select: "name slug" },
        { path: "author", select: "fullname" }
      ],
      sort: { createdAt: -1 }
    }
  );

  res.render("search", { paginatenews, keyword, query: req.query });
};


/* ================= AUTHOR ================= */
const author = async (req, res,next) => {
  const author = await userModel.findById(req.params.id);

  if (!author) {
    
   return next(throwError("Author not found", 404));

  }

const paginatenews=await paginate(newsModel,{ author: req.params.id},
  req.query,
  {
     populate:[
       {path:"category",select:"name slug"},
       {path:"author",select:"fullname"}
      ],
      sort:{createdAt:-1}
  })
  res.render("author", { paginatenews, author, query: req.query });
};

/* ================= COMMENT (future) ================= */
const comment = async (req, res,next) => {
  const {name,email,content}=req.body;
  try{
 const newscomment = new commentModel({
  name,
  email,
  content,
  article: req.params.id,
  status: 'pending'   // 👈 yeh add karo
});

  await newscomment.save();
 res.redirect(`/single/${req.params.id}`);
}catch(err){
 return next(throwError("Something went wrong", 500));



}
};

const testing = async (req, res) => {
  const news = await newsModel.find();
  res.json(news);
}

module.exports = {
  index,
  category,
  singlearticle,
  search,
  author,
  comment,
  testing
};
