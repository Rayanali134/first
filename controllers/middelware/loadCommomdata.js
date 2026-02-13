const categoryModel = require("../models/Category");
const settingsModel = require("../models/Settings");
const newsModel = require("../models/News");
const NodeCache = require("node-cache");
const myCache = new NodeCache();
const loadData = async (req, res, next) => {
  try {
    var latestnews = myCache.get("latestCache");
    var categories = myCache.get("categoriesCache");
    var settingsModels = myCache.get("settingsCache");
    res.locals = res.locals || {};

    if (!latestnews && !categories && !settingsModels) {
      latestnews = await newsModel
        .find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate("category", { name: 1, slug: 1 })
        .populate("author", "fullname").lean();

      settingsModels = await settingsModel.findOne().lean();

      const categoriesInuse = await newsModel.distinct("category");
      categories = await categoryModel.find({
        _id: { $in: categoriesInuse },
      }).lean();
      myCache.set("latestCache", latestnews, 3600);
      myCache.set("categoriesCache", categories, 3600);
      myCache.set("settingsCache", settingsModels, 3600);
    }

    res.locals.latestnews = latestnews;
    res.locals.settingsModels = settingsModels;
    res.locals.categories = categories;

    next();
  } catch (err) {
    next(err);
  }
};

module.exports = loadData;
