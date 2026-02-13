const categoryModel=require("../models/Category");
const newsModel=require("../models/News");
const {  validationResult } = require("express-validator");

const allcategory=async (req,res)=>{
    const categories=await categoryModel.find();
    res.render("admin/categories",{
        layout:"admin/layout",
         role:req.role,
         categories
    });
}
const addcategorypage=async (req,res)=>{
    res.render("admin/categories/create",{
        layout:"admin/layout",
         role:req.role,
         errors:[]
    })
}
const addcategory = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        // Agar validation error ho, turant form render karo errors ke saath
        return res.render("admin/categories/create", {
            layout: "admin/layout",
            role: req.role,
            errors: errors.array(),
            data: req.body  // <-- form ko prefill karne ke liye
        });
    }
    // Validation pass hua, ab try-catch
    try {
        await categoryModel.create(req.body);
        res.redirect("/admin/category");
    } catch (err) {
        console.log(err);
        res.redirect("/admin/category");
    }
};


const updatecategorypage=async (req,res)=>{
    const id=req.params.id;
    
    try{
        const data=await categoryModel.findById(id);   
        if(!data){
            return res.redirect("/admin/category");
        }
        res.render("admin/categories/update",{
            layout:"admin/layout",
             role:req.role,
             data,
             errors:[]
        })
    }
    catch(err){
        console.log(err);
        res.redirect("/admin/category");
    }
}

const updatecategory = async (req, res) => {
    const id = req.params.id;
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
        const data = await categoryModel.findById(id);
        return res.render("admin/categories/update", {
            layout: "admin/layout",
            role: req.role,
            data,
            errors: errors.array()
        });
    }

    try {
       const data=await categoryModel.findById(id);
       if(!data){
        throw new Error("Category not found", 400);
       }
       data.name=req.body.name;
       data.description=req.body.description;
       await data.save()
        res.redirect("/admin/category");
    } catch (err) {
        console.log(err);
        res.redirect("/admin/category");
    }
};

const deletecategorypage = async (req, res) => {
  const id = req.params.id;

  try {
    // 1️⃣ Check if category is used in news
    const newsCount = await newsModel.countDocuments({ category: id });

    if (newsCount > 0) {
      return res.status(400).json({
        success: false,
        message: "Cannot delete category. It is used in news articles."
      });
    }

    // 2️⃣ Delete category only if NOT used
    const category = await categoryModel.findByIdAndDelete(id);

    if (!category) {
      return res.status(404).json({
        success: false,
        message: "Category not found"
      });
    }

    // 3️⃣ Success response
    res.status(200).json({
      success: true,
      message: "Category deleted successfully"
    });

  } catch (err) {
    console.log(err);
    res.status(500).json({ error: "Server error" });
  }
};

module.exports = {
    allcategory,
    addcategorypage,
    addcategory,
    updatecategorypage,
    updatecategory,
    deletecategorypage
};
