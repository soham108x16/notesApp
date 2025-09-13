const express = require('express');
const app = express();
const path = require('path');
const fs = require('fs');

app.set("view engine", "ejs");
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Home route → list all files
app.get('/', function (req, res) {
  fs.readdir(`./files`, function (err, files) {
    if (err) return res.send("Error reading files");
    res.render('index', { files: files });
  });
});

// Show file content
app.get('/file/:filename', function (req, res) {
  fs.readFile(`./files/${req.params.filename}`, 'utf8', function (err, data) {
    if (err) return res.send("Error reading file");
    res.render('show', { filename: req.params.filename, filedata: data });
  });
});

// Edit file (GET → show form with current content)
app.get('/edit/:filename', function (req, res) {
  fs.readFile(`./files/${req.params.filename}`, 'utf8', function (err, data) {
    if (err) return res.send("Error reading file");
    res.render('edit', { filename: req.params.filename, description: data });
  });
});

// Edit file (POST → update file with new content)
// Edit file (POST → update file name and content)
app.post('/edit', function (req, res) {
  let oldPath = `./files/${req.body.filename}`;
  let newPath = `./files/${req.body.title}`;
  
  // First rename (if the title changed)
  fs.rename(oldPath, newPath, function (err) {
    if (err) return res.send("Error renaming file");

    // Then update content
    fs.writeFile(newPath, req.body.description, function (err) {
      if (err) return res.send("Error updating content");
      res.redirect('/');
    });
  });
});


// Create file
app.post('/create', function (req, res) {
  let fileName = req.body.title.split(' ').join('') + ".txt";
  fs.writeFile(`./files/${fileName}`, req.body.description, function (err) {
    if (err) console.log(err);
    res.redirect('/');
  });
});

app.listen(3000, () => console.log("Server running on http://localhost:3000"));
