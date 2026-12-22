const mongoose = require('mongoose');

const recipeIngredientSchema = new mongoose.Schema(
  {
    inventoryItem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'InventoryItem',
      required: true,
    },
    quantityRequired: {
      type: Number,
      required: true,
      min: [0.001, 'Quantity required must be greater than 0'],
    },
  },
  { _id: false }
);

const menuItemSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Dish/Item name is required'],
      trim: true,
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    price: {
      type: Number,
      required: [true, 'Item price is required'],
      min: [0, 'Price must be positive'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    imageUrl: {
      type: String,
      default: '',
    },
    dietaryType: {
      type: String,
      enum: ['Veg', 'Non-Veg', 'Vegan', 'Jain/Gluten-Free'],
      default: 'Veg',
    },
    isAvailable: {
      type: Boolean,
      default: true, // For 86'd / Out of Stock toggle
    },
    prepTimeMinutes: {
      type: Number,
      default: 15,
      min: 1,
    },
    recipe: [recipeIngredientSchema],
    customizationOptions: {
      spiceLevels: {
        type: [String],
        enum: ['Mild', 'Medium', 'Spicy', 'Extra Spicy'],
        default: ['Mild', 'Medium', 'Spicy'],
      },
      addOns: [
        {
          name: { type: String, required: true },
          price: { type: Number, required: true, min: 0 },
        },
      ],
    },
    taxRate: {
      type: Number,
      default: 5.0, // Default 5% GST
    },
  },
  {
    timestamps: true,
  }
);

menuItemSchema.index({ category: 1 });
menuItemSchema.index({ isAvailable: 1 });
menuItemSchema.index({ dietaryType: 1 });

module.exports = mongoose.model('MenuItem', menuItemSchema);
