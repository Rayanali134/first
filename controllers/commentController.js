const commentModel=require("../models/Comment");
const throwError = require("../views/utils/error");
const newsModel = require("../models/News");
const allcomment = async (req, res, next) => {
  try {
    let comments;

    if (req.role === "admin") {
      comments = await commentModel
        .find()
        .populate("article", "title")
        .sort({ createdAt: -1 });
    } else if (req.role === "author") {
      const newsList = await newsModel.find({ author: req.userId });
      const newsIds = newsList.map(n => n._id);
      comments = await commentModel
        .find({ article: { $in: newsIds } })
        .populate("article", "title")
        .sort({ createdAt: -1 });
    }
    res.render("admin/comments", {
      layout: "admin/layout",
      role: req.role,
      comments
    });
  } catch (err) {
    console.log(err);
    res.status(500).send("Server error");
  }
};

const commentstatus = async (req, res) => {
  try {
    const updatecomment = await commentModel.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true }
    );

    if (!updatecomment) {
      return res.status(404).json({ success: false, message: "Comment not found" });
    }

    res.json({ success: true });
  } catch (err) {
    console.log(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
};

const deletecomment=async(req,res)=>{
  try{
  const deletecomment=await commentModel.findByIdAndDelete(req.params.id);
  if(!deletecomment){
    throw new Error("comment not found", 404);
  }
  res.json({success:true})
}catch(err){
  throw new Error("server not found", 500);
}
  
}

module.exports={
  allcomment,
 commentstatus,
  deletecomment
}