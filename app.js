// Enable modern JavaScript features for Node.js
// jshint esversion:6

// Core dependencies
const express = require("express");       // Minimalist web framework for REST API routing
const bodyParser = require("body-parser"); // Middleware for parsing URL-encoded data
const ejs = require("ejs");               // Embedded JavaScript templating engine
const mongoose = require("mongoose");     // ODM for MongoDB to manage schemas and models

// Initialize Express application
const app = express();

// Configure view engine for server-side rendering (optional for API but useful for future extensions)
app.set("view engine", "ejs");

// Middleware configuration
app.use(bodyParser.urlencoded({ extended: true })); // Parse incoming POST requests with extended syntax
app.use(express.static("public"));                  // Serve static assets like CSS, JS, images

// Connect to MongoDB instance, ensure proper URL parser is used
mongoose.connect("mongodb://localhost:27017/wikiDB", { useNewUrlParser: true });

// Define the schema for articles in MongoDB
const articleSchema = {
  title: String,   // Article title as string
  content: String  // Article body content
};

// Create a Mongoose model for CRUD operations on articles collection
const Article = mongoose.model("Article", articleSchema);

/////////////////////////////////////// ROUTES FOR ALL ARTICLES ///////////////////////////////////////

// Route chaining for '/articles' endpoint to handle GET, POST, DELETE
app.route("/articles")

  // GET: Retrieve all articles from the database
  .get((req, res) => {
    Article.find((err, foundArticles) => {
      if (!err) {
        res.send(foundArticles); // Return array of all articles
      } else {
        res.status(500).send(err); // Return server error if query fails
      }
    });
  })

  // POST: Add a new article to the database
  .post((req, res) => {
    const newArticle = new Article({
      title: req.body.title,
      content: req.body.content
    });

    newArticle.save(err => {
      if (!err) {
        res.send("Successfully added a new article.");
      } else {
        res.status(500).send(err);
      }
    });
  })

  // DELETE: Remove all articles from the database
  .delete((req, res) => {
    Article.deleteMany(err => {
      if (!err) {
        res.send("Successfully deleted all articles.");
      } else {
        res.status(500).send(err);
      }
    });
  });

/////////////////////////////////////// ROUTES FOR SPECIFIC ARTICLE ///////////////////////////////////////

// Route chaining for '/articles/:articleTitle' endpoint
app.route("/articles/:articleTitle")

  // GET: Retrieve a single article by its title
  .get((req, res) => {
    Article.findOne({ title: req.params.articleTitle }, (err, foundArticle) => {
      if (foundArticle) {
        res.send(foundArticle);
      } else {
        res.status(404).send("No article matching that title was found.");
      }
    });
  })

  // PUT: Fully update (overwrite) an article's title and content
  .put((req, res) => {
    Article.update(
      { title: req.params.articleTitle }, // Filter: find by title
      { title: req.body.title, content: req.body.content }, // New values
      { overwrite: true }, // Overwrite entire document
      err => {
        if (!err) {
          res.send("Successfully updated the selected article.");
        } else {
          res.status(500).send(err);
        }
      }
    );
  })

  // PATCH: Partially update fields of an article
  .patch((req, res) => {
    Article.update(
      { title: req.params.articleTitle },
      { $set: req.body }, // Dynamically update only the fields sent in request
      err => {
        if (!err) {
          res.send("Successfully updated article.");
        } else {
          res.status(500).send(err);
        }
      }
    );
  })

  // DELETE: Remove a specific article by title
  .delete((req, res) => {
    Article.deleteOne({ title: req.params.articleTitle }, err => {
      if (!err) {
        res.send("Successfully deleted the corresponding article.");
      } else {
        res.status(500).send(err);
      }
    });
  });

// Start server on port 3000 and log a confirmation
app.listen(3000, () => {
  console.log("Server started on port 3000 ✅");
});
