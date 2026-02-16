require("dotenv").config();
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const dotenv = require("dotenv");
const { validationResult } = require("express-validator");

const userModel = require("../models/User");
const fs=require("fs");
const newsModel = require("../models/News");
const categoryModel = require("../models/Category");
const settingsModel = require("../models/Settings");    
const throwError = require("../views/utils/error");


const login = (req, res) => {
    res.render("admin/login", {
        layout: false,
        errors: []   // ✅ important
    });
};


const adminlogin = async (req, res, next) => {
    const error = validationResult(req);
    if (!error.isEmpty()) {
        return res.render("admin/login", {
            layout: false,
            errors: error.array()
        });
    }

    const { username, password } = req.body;
    console.log("FORM DATA:", req.body);

    try {
        const user = await userModel.findOne({ username: username });


        console.log("DB USER:", user);

        if (!user) {
            return res.status(400).send("User not found");
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).send("Incorrect password");
        }

        const jwtdata = {
            id: user._id,
            name: user.fullname,
            role: user.role
        };

        const token = jwt.sign(jwtdata, process.env.JWT_SECRET, {
            expiresIn: "1h"
        });

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "lax",
            secure: false,
            maxAge: 60 * 60 * 1000
        });

        res.redirect("/admin/dashboard");
    } catch (error) {
        next(error);
    }
};

const logout = async (req, res) => {
    res.clearCookie('token');
    res.redirect("/admin");
}
const dashboard = async (req, res,next) => {
    try {
        let articlecount;
        if(req.role==="admin"){
            articlecount = await newsModel.countDocuments();
        }else if(req.role==="author"){
            articlecount = await newsModel.countDocuments({author:req.userId});
        }
         
        const usercount = await userModel.countDocuments();
        const categorycount = await categoryModel.countDocuments();
        res.render("admin/dashboard", {
            layout: "admin/layout",
            role: req.role,
            fullname: req.fullname,
            articlecount,
            usercount,
            categorycount
        })
    } catch (error) {
        next(error);
    }
};
    const settings = async (req, res) => {
        const setting=await settingsModel.findOne();
        res.render("admin/setting", {
            layout: "admin/layout",
            role: req.role,
            setting
        })
    }
   const savesetting = async (req, res, next) => {
  const { article_title, footer_description } = req.body;
  let website_logo = req.file ? req.file.filename : null;

  try {
    let settings = await settingsModel.findOne(); // 👈 let use karo

    // agar settings nahi milin → new banao
    if (!settings) {
      settings = new settingsModel();
    }

    settings.article_title = article_title;
    settings.footer_description = footer_description;

    if (website_logo) {
      if (settings.website_logo) {
        const fs = require("fs");
        const path = require("path");
        const filepath = path.join(
          __dirname,
          "../public/uploads/",
          settings.website_logo
        );
        fs.unlinkSync(filepath);
      }
      settings.website_logo = website_logo;
    }

    await settings.save();
    return res.redirect("/admin/setting");

  } catch (error) {
    next(error);
  }
};


    const alluser = async (req, res) => {
        const user = await userModel.find();
        res.render("admin/user", {
            user: user,
            layout: "admin/layout",
            role: req.role
        });
    }

    const adduserpage = async (req, res) => {
        res.render("admin/user/create", {
            layout: "admin/layout",
            role: req.role,
            errors:[]
        });  
    }

    const adduser = async (req, res) => {
        const error=validationResult(req);;
        if(!error.isEmpty()){
            return res.render("admin/user/create", {
                 layout: "admin/layout",
                 role: req.role,
                 errors:error.array()
             });
        }
        await userModel.create(req.body);

        res.redirect("/admin/user");
    }

    const updateuserpage = async (req, res,next) => {
        try {
            const user = await userModel.findById(req.params.id);
            if (!user) {    
                throw throwError("User not found", 404);
            }
         
            res.render("admin/user/update", {
                user: user,
                layout: "admin/layout",
                role: req.role,
                errors:[]
            });
        } catch (error) {
            next(error);
        }
    };


    const updateuser = async (req, res,next) => {
        const id = req.params.id;
        const error=validationResult(req);
        if(!error.isEmpty()){
            return res.render("admin/user/update", {
                 layout: "admin/layout",
                 user:req.body,
                 role: req.role,
                 errors:error.array()
             });
        }
      const user = await userModel.findById(req.params.id);
        const { fullname, password, role } = req.body;
        try {
            const user = await userModel.findById(id);
            if (!user) {
                throw throwError("User not found", 404);
            }
            user.fullname = fullname || user.fullname;
            if (password) {
                user.password = password;
            }
            user.role = role || user.role;
            await user.save();
            res.redirect("/admin/user");
        } catch (error) {
            next(error);
        }
       
    }

        const deleteuserpage = async (req, res,next) => {
        const id = req.params.id;
        try {
            const count=await newsModel.countDocuments({author:id});

            if (count >0){
                return res.status(400).json({success:false,message:"Cannot delete user with associated articles."});
            }

      
            const user = await userModel.findByIdAndDelete(id);
            if (!user) {
                throw throwError("User not found", 404);
            }
            res.json({ success: true });
        } 
        catch (error) {
            next(error);
        }
    };

    module.exports = {
        login,
        adminlogin,
        logout,
        dashboard,
        alluser,
        adduserpage,
        adduser,
        updateuserpage,
        updateuser,
        deleteuserpage,
        settings,
      savesetting

    }

