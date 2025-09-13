const mongoose = require('mongoose');

const recipeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  instructions: { type: String, required: true },
  image: { type: String, default: '' },
  vegetarian: { type: Boolean, default: false },
  prepTime: { type: Number, default: 0 }, 
  createdAt: { type: Date, default: Date.now }
});

const Recipe = mongoose.model('Recipe', recipeSchema);
module.exports = Recipe;
