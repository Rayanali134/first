const express = require("express")
const router = express.Router()

const {
    index,
    category,
    singlearticle,
    search,
    author,
    comment,
    testing
} = require("../controllers/frontendController")
const loaddata=require("../middelware/loadCommomdata");

router.use(loaddata)
router.get("/", index);
router.get("/category/:slug", category);
router.get("/single/:id", singlearticle);
router.get("/search", search);
router.get("/author/:id", author);
router.post('/single/:id/comment', comment);
router.get("/testing", testing);

router.use((req, res,next) => {
  res.status(404).render("404", {
    message: "Page Not Found",
  });
});

router.use((err, req, res, next) => {
  console.error(err);

  const status = err.status || err.statusCode || 500;

  res.status(status).render("errors", {
    message: err.message || "Something went wrong",
    status,
    
  });
});



/*******  38f52114-2b11-4896-a66f-2efbf3e3a25b  *******/

module.exports = router;
