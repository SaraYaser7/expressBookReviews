const express = require('express');
const axios = require('axios');
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Base URL of this Express server (index.js listens on port 5000)
const BASE_URL = "http://localhost:5000";

// Wraps access to the books database in a Promise, so the routes below
// resolve their data asynchronously instead of reading it directly.
const getBooksAsync = () => {
  return new Promise((resolve, reject) => {
    if (books) {
      resolve(books);
    } else {
      reject(new Error("Book database is unavailable"));
    }
  });
};

// Returns every [isbn, book] pair whose field matches the value (case-insensitive)
const findBooksBy = (allBooks, field, value) => {
  const target = value.trim().toLowerCase();
  return Object.keys(allBooks)
    .filter((isbn) => allBooks[isbn][field].toLowerCase() === target)
    .map((isbn) => ({ isbn: isbn, ...allBooks[isbn] }));
};


public_users.post("/register", (req,res) => {
  //Write your code here
  return res.status(300).json({message: "Yet to be implemented"});
});

// Get the book list available in the shop
public_users.get('/', function (req, res) {
  getBooksAsync()
    .then((allBooks) => res.status(200).send(JSON.stringify(allBooks, null, 4)))
    .catch((error) => res.status(500).json({ message: error.message }));
});

// Get book details based on ISBN
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  getBooksAsync()
    .then((allBooks) => {
      const book = allBooks[isbn];
      if (book) {
        return res.status(200).json(book);
      }
      return res.status(404).json({ message: `Book with ISBN ${isbn} not found` });
    })
    .catch((error) => res.status(500).json({ message: error.message }));
});

// Get book details based on author
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;
  getBooksAsync()
    .then((allBooks) => {
      const matches = findBooksBy(allBooks, "author", author);
      if (matches.length > 0) {
        return res.status(200).json(matches);
      }
      return res.status(404).json({ message: `No books found by author ${author}` });
    })
    .catch((error) => res.status(500).json({ message: error.message }));
});

// Get all books based on title
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  getBooksAsync()
    .then((allBooks) => {
      const matches = findBooksBy(allBooks, "title", title);
      if (matches.length > 0) {
        return res.status(200).json(matches);
      }
      return res.status(404).json({ message: `No books found with title ${title}` });
    })
    .catch((error) => res.status(500).json({ message: error.message }));
});

//  Get book review
public_users.get('/review/:isbn',function (req, res) {
  //Write your code here
  return res.status(300).json({message: "Yet to be implemented"});
});


// ---------------------------------------------------------------------------
// Tasks 10-13: retrieve books from the server above using Axios with async/await
// ---------------------------------------------------------------------------

// Turns an Axios error into a readable Error, using the server's message when there is one
const axiosErrorMessage = (error) => {
  if (error.response) {
    const serverMessage = error.response.data && error.response.data.message;
    return new Error(`Request failed (${error.response.status}): ${serverMessage || error.message}`);
  }
  return new Error(`Could not reach the book server at ${BASE_URL}: ${error.message}`);
};

// Task 10: Get the list of all books
const getAllBooks = async () => {
  try {
    const response = await axios.get(`${BASE_URL}/`);
    return response.data;
  } catch (error) {
    throw axiosErrorMessage(error);
  }
};

// Task 11: Get book details based on ISBN
const getBookByISBN = async (isbn) => {
  try {
    const response = await axios.get(`${BASE_URL}/isbn/${encodeURIComponent(isbn)}`);
    return response.data;
  } catch (error) {
    throw axiosErrorMessage(error);
  }
};

// Task 12: Get book details based on author
const getBooksByAuthor = async (author) => {
  try {
    const response = await axios.get(`${BASE_URL}/author/${encodeURIComponent(author)}`);
    return response.data;
  } catch (error) {
    throw axiosErrorMessage(error);
  }
};

// Task 13: Get book details based on title
const getBooksByTitle = async (title) => {
  try {
    const response = await axios.get(`${BASE_URL}/title/${encodeURIComponent(title)}`);
    return response.data;
  } catch (error) {
    throw axiosErrorMessage(error);
  }
};

module.exports.general = public_users;
module.exports.getAllBooks = getAllBooks;
module.exports.getBookByISBN = getBookByISBN;
module.exports.getBooksByAuthor = getBooksByAuthor;
module.exports.getBooksByTitle = getBooksByTitle;
