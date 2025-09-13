const dotenv = require("dotenv");
dotenv.config();
const express = require("express");
const app = express();

const mongoose = require("mongoose");
const methodOverride = require("method-override");
const morgan = require("morgan");
const path = require("path");

// Set the port from environment variable or default to 3000
const PORT = process.env.PORT ? process.env.PORT : "3000";
const Recipe = require('./models/Recipe');



//mid
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false })); 
app.use(methodOverride('_method')); 
app.use(express.static(path.join(__dirname, 'public')));
app.use(morgan('dev'));

//mangodb
mongoose.connect(process.env.MONGODB_URI);

mongoose.connection.on("connected", () => {
  console.log(`Connected to MongoDB ${mongoose.connection.name}.`);
});



//root
app.get('/', (req, res) => res.redirect('/recipes'));

//recipes
app.get('/recipes', async (req, res) => {
    const recipes = await Recipe.find({}).sort({ createdAt: -1 });
    res.render('index', { recipes });
  
});

//new rec
app.get('/recipes/new', (req, res) => {
  res.render('new');
});

//creat
app.post('/recipes', async (req, res) => {

    let { name, ingredients, instructions, image, vegetarian, prepTime } = req.body;
    if (typeof ingredients === 'string') {
      ingredients = ingredients
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    }
    vegetarian = vegetarian === 'on'; 
    prepTime = Number(prepTime) || 0;

    const newRecipe = new Recipe({ name, ingredients, instructions, image, vegetarian, prepTime });
    await newRecipe.save();
    res.redirect(`/recipes/${newRecipe._id}`);
  
});


//byId
app.get('/recipes/:id', async (req, res) => {
    const { id } = req.params;
    const recipe = await Recipe.findById(id);
    if (!recipe) return res.status(404).send('Recipe not found');
    res.render('show', { recipe });
});

//edit rec
app.get('/recipes/:id/edit', async (req, res) => {
    const recipe = await Recipe.findById(req.params.id);
    if (!recipe) return res.status(404).send('Recipe not found');
    res.render('edit', { recipe });
});

//update rec
app.put('/recipes/:id', async (req, res) => {
  
    let { name, ingredients, instructions, image, vegetarian, prepTime } = req.body;
    if (typeof ingredients === 'string') {
      ingredients = ingredients
        .split(',')
        .map(s => s.trim())
        .filter(Boolean);
    }
    vegetarian = vegetarian === 'on';
    prepTime = Number(prepTime) || 0;

    const updated = await Recipe.findByIdAndUpdate(
      req.params.id,
      { name, ingredients, instructions, image, vegetarian, prepTime },
      { new: true, runValidators: true }
    );
    res.redirect(`/recipes/${updated._id}`);
 
});

//delet
app.delete('/recipes/:id', async (req, res) => {
  
    await Recipe.findByIdAndDelete(req.params.id);
    res.redirect('/recipes');
});


//test
app.get('/test', (req, res) => res.send('Server is up!'));

//server
app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});

