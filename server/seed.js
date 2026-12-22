const mongoose = require('mongoose');
require('dotenv').config();
const { connectDB } = require('./src/config/db');

// Models
const User = require('./src/models/User');
const Table = require('./src/models/Table');
const Category = require('./src/models/Category');
const InventoryItem = require('./src/models/InventoryItem');
const MenuItem = require('./src/models/MenuItem');
const Order = require('./src/models/Order');
const Reservation = require('./src/models/Reservation');
const Settings = require('./src/models/Settings');

const seedData = async () => {
  console.log('[Seed] Starting restaurant database population...');

  // Clear existing collections
  await User.deleteMany({});
  await Table.deleteMany({});
  await Category.deleteMany({});
  await InventoryItem.deleteMany({});
  await MenuItem.deleteMany({});
  await Order.deleteMany({});
  await Reservation.deleteMany({});
  await Settings.deleteMany({});

  console.log('[Seed] Cleared existing records.');

  // 1. Create Staff Users
  const users = await User.create([
    {
      name: 'Rajesh Sharma (Admin)',
      email: 'admin@rms.com',
      password: 'admin123',
      pin: '1111',
      role: 'Admin',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    },
    {
      name: 'Priya Nair (Manager)',
      email: 'manager@rms.com',
      password: 'manager123',
      pin: '2222',
      role: 'Manager',
      avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
    },
    {
      name: 'Rahul Verma (Captain)',
      email: 'waiter@rms.com',
      password: 'waiter123',
      pin: '3333',
      role: 'Waiter',
      avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    },
    {
      name: 'Anita Roy (Floor Staff)',
      email: 'waiter2@rms.com',
      password: 'waiter123',
      pin: '3334',
      role: 'Waiter',
      avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
    },
    {
      name: 'Chef Vikram (Head Chef)',
      email: 'kitchen@rms.com',
      password: 'kitchen123',
      pin: '4444',
      role: 'Kitchen',
      avatar: 'https://images.unsplash.com/photo-1577219491135-ce391730fb2c?w=150',
    },
  ]);
  console.log(`[Seed] Seeded ${users.length} staff users.`);

  // 2. Create Restaurant Settings
  const settings = await Settings.create({
    restaurantName: 'The Royal Feast RMS',
    address: 'Plot 45, Indiranagar 100ft Road, Bengaluru, Karnataka 560038',
    phone: '+91 80 4123 4567',
    gstin: '29AABCU9603R1ZX',
    cgstRate: 2.5,
    sgstRate: 2.5,
    serviceChargeRate: 0,
    currency: '₹',
    receiptFooter: 'Thank you for dining with us! Hope to see you again soon.',
  });
  console.log('[Seed] Seeded restaurant settings.');

  // 3. Create Tables
  const tableData = [
    { tableNumber: 'T-01', section: 'Main Dining', capacity: 2, status: 'Available', position: { x: 50, y: 50 } },
    { tableNumber: 'T-02', section: 'Main Dining', capacity: 4, status: 'Available', position: { x: 180, y: 50 } },
    { tableNumber: 'T-03', section: 'Main Dining', capacity: 4, status: 'Available', position: { x: 310, y: 50 } },
    { tableNumber: 'T-04', section: 'Main Dining', capacity: 6, status: 'Available', position: { x: 50, y: 180 } },
    { tableNumber: 'T-05', section: 'Main Dining', capacity: 8, status: 'Available', position: { x: 180, y: 180 } },
    { tableNumber: 'T-06', section: 'Main Dining', capacity: 4, status: 'Needs Cleaning', position: { x: 310, y: 180 } },

    { tableNumber: 'P-01', section: 'Patio', capacity: 2, status: 'Available', position: { x: 50, y: 310 } },
    { tableNumber: 'P-02', section: 'Patio', capacity: 4, status: 'Available', position: { x: 180, y: 310 } },
    { tableNumber: 'P-03', section: 'Patio', capacity: 4, status: 'Reserved', position: { x: 310, y: 310 } },

    { tableNumber: 'B-01', section: 'Bar', capacity: 2, status: 'Available', position: { x: 450, y: 50 } },
    { tableNumber: 'B-02', section: 'Bar', capacity: 2, status: 'Available', position: { x: 450, y: 150 } },
    { tableNumber: 'B-03', section: 'Bar', capacity: 3, status: 'Available', position: { x: 450, y: 250 } },

    { tableNumber: 'PDR-01', section: 'Private Dining', capacity: 12, status: 'Available', position: { x: 450, y: 350 } },
  ];
  const tables = await Table.create(tableData);
  console.log(`[Seed] Seeded ${tables.length} tables.`);

  // 4. Create Inventory Raw Materials
  const inventoryItemsData = [
    { name: 'Paneer (Cottage Cheese)', category: 'Dairy', unit: 'kg', currentStock: 25, minThreshold: 5, costPerUnit: 340, supplier: 'Amul Dairy Dist.' },
    { name: 'Chicken Breast (Boneless)', category: 'Meat', unit: 'kg', currentStock: 30, minThreshold: 8, costPerUnit: 280, supplier: 'FreshFarms Poultry' },
    { name: 'Basmati Rice (Aged)', category: 'Grains', unit: 'kg', currentStock: 60, minThreshold: 12, costPerUnit: 110, supplier: 'Royal Rice Mills' },
    { name: 'Dairy Milk', category: 'Dairy', unit: 'ltr', currentStock: 25, minThreshold: 5, costPerUnit: 68, supplier: 'Nandini Dairy' },
    { name: 'Pure Butter', category: 'Dairy', unit: 'kg', currentStock: 18, minThreshold: 4, costPerUnit: 520, supplier: 'Amul Dairy Dist.' },
    { name: 'Fresh Heavy Cream', category: 'Dairy', unit: 'ltr', currentStock: 12, minThreshold: 3, costPerUnit: 240, supplier: 'Amul Dairy Dist.' },
    { name: 'Wheat Flour / Maida', category: 'Grains', unit: 'kg', currentStock: 45, minThreshold: 10, costPerUnit: 48, supplier: 'Aashirvaad Grains' },
    { name: 'Sweet Corn Kernels', category: 'Produce', unit: 'kg', currentStock: 15, minThreshold: 4, costPerUnit: 90, supplier: 'Metro Cash & Carry' },
    { name: 'Royal Garam Masala Blend', category: 'Spices & Condiments', unit: 'kg', currentStock: 6, minThreshold: 1.5, costPerUnit: 680, supplier: 'MDH Spices' },
    { name: 'Fresh Mint & Coriander', category: 'Produce', unit: 'kg', currentStock: 8, minThreshold: 2, costPerUnit: 70, supplier: 'Local Organic Farms' },
    { name: 'Espresso Coffee Beans', category: 'Beverage Stock', unit: 'kg', currentStock: 10, minThreshold: 2.5, costPerUnit: 850, supplier: 'Blue Tokai Roasters' },
    { name: 'Dark Chocolate / Cocoa', category: 'Bakery', unit: 'kg', currentStock: 8, minThreshold: 2, costPerUnit: 580, supplier: 'Morde Chocolates' },
    { name: 'Vanilla Ice Cream Tub', category: 'Dairy', unit: 'kg', currentStock: 14, minThreshold: 3, costPerUnit: 240, supplier: 'Kwality Wall’s' },
    { name: 'Refined Sunflower Oil', category: 'Spices & Condiments', unit: 'ltr', currentStock: 35, minThreshold: 8, costPerUnit: 135, supplier: 'Fortune Foods' },
  ];
  const inventory = await InventoryItem.create(inventoryItemsData);
  console.log(`[Seed] Seeded ${inventory.length} inventory items.`);

  // Map inventory by name for easy recipe linking
  const invMap = {};
  inventory.forEach((item) => {
    invMap[item.name] = item._id;
  });

  // 5. Create Menu Categories
  const categories = await Category.create([
    { name: 'Starters', description: 'Crisp appetizers, tandoori skewers, and finger foods', icon: 'Utensils', sortOrder: 1 },
    { name: 'Mains', description: 'Rich curries, fragrant biryanis, and chef specialties', icon: 'Flame', sortOrder: 2 },
    { name: 'Breads', description: 'Freshly baked tandoori naans, rotis, and kulchas', icon: 'Wheat', sortOrder: 3 },
    { name: 'Desserts', description: 'Indulgent traditional sweets and gourmet plated desserts', icon: 'Cake', sortOrder: 4 },
    { name: 'Beverages', description: 'Signature coolers, artisanal coffees, and refreshing teas', icon: 'Coffee', sortOrder: 5 },
  ]);
  console.log(`[Seed] Seeded ${categories.length} categories.`);

  const catMap = {};
  categories.forEach((cat) => {
    catMap[cat.name] = cat._id;
  });

  // 6. Create Menu Items with Customization & Recipes
  const menuItemsData = [
    // Starters
    {
      name: 'Paneer Tikka Angara',
      category: catMap['Starters'],
      price: 290,
      description: 'Cottage cheese marinated in tandoori spices and charred over charcoal',
      imageUrl: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=500',
      dietaryType: 'Veg',
      isAvailable: true,
      prepTimeMinutes: 14,
      recipe: [
        { inventoryItem: invMap['Paneer (Cottage Cheese)'], quantityRequired: 0.25 },
        { inventoryItem: invMap['Pure Butter'], quantityRequired: 0.04 },
        { inventoryItem: invMap['Royal Garam Masala Blend'], quantityRequired: 0.02 },
      ],
      customizationOptions: {
        spiceLevels: ['Mild', 'Medium', 'Spicy', 'Extra Spicy'],
        addOns: [{ name: 'Extra Mint Chutney & Salad', price: 30 }, { name: 'Melted Cheese Glaze', price: 60 }],
      },
    },
    {
      name: 'Murgh Malai Kebab',
      category: catMap['Starters'],
      price: 360,
      description: 'Tender chicken morsels steeped in cream, cardamom, and gentle spices',
      imageUrl: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=500',
      dietaryType: 'Non-Veg',
      isAvailable: true,
      prepTimeMinutes: 16,
      recipe: [
        { inventoryItem: invMap['Chicken Breast (Boneless)'], quantityRequired: 0.28 },
        { inventoryItem: invMap['Fresh Heavy Cream'], quantityRequired: 0.05 },
        { inventoryItem: invMap['Pure Butter'], quantityRequired: 0.03 },
      ],
      customizationOptions: {
        spiceLevels: ['Mild', 'Medium', 'Spicy'],
        addOns: [{ name: 'Extra Lachha Onion', price: 20 }, { name: 'Rumali Roti Pair', price: 50 }],
      },
    },
    {
      name: 'Crispy Corn Salt & Pepper',
      category: catMap['Starters'],
      price: 230,
      description: 'Golden sweet corn tossed with spring onions, pepper, and wok seasonings',
      imageUrl: 'https://images.unsplash.com/photo-1551782450-a2132b4ba21d?w=500',
      dietaryType: 'Vegan',
      isAvailable: true,
      prepTimeMinutes: 10,
      recipe: [
        { inventoryItem: invMap['Sweet Corn Kernels'], quantityRequired: 0.25 },
        { inventoryItem: invMap['Refined Sunflower Oil'], quantityRequired: 0.05 },
      ],
      customizationOptions: {
        spiceLevels: ['Mild', 'Medium', 'Spicy', 'Extra Spicy'],
        addOns: [{ name: 'Extra Lemon-Chili Mayo', price: 30 }],
      },
    },

    // Mains
    {
      name: 'Royal Butter Chicken (Murgh Makhani)',
      category: catMap['Mains'],
      price: 430,
      description: 'Char-grilled chicken simmered in a silky tomato, cashew, and makhani gravy',
      imageUrl: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=500',
      dietaryType: 'Non-Veg',
      isAvailable: true,
      prepTimeMinutes: 18,
      recipe: [
        { inventoryItem: invMap['Chicken Breast (Boneless)'], quantityRequired: 0.3 },
        { inventoryItem: invMap['Pure Butter'], quantityRequired: 0.06 },
        { inventoryItem: invMap['Fresh Heavy Cream'], quantityRequired: 0.06 },
        { inventoryItem: invMap['Royal Garam Masala Blend'], quantityRequired: 0.02 },
      ],
      customizationOptions: {
        spiceLevels: ['Mild', 'Medium', 'Spicy'],
        addOns: [{ name: 'Boneless Extra Chicken (100g)', price: 110 }, { name: 'Extra Makhani Gravy Bowl', price: 80 }],
      },
    },
    {
      name: 'Paneer Butter Masala',
      category: catMap['Mains'],
      price: 350,
      description: 'Velvety cottage cheese cubes bathed in aromatic makhani gravy',
      imageUrl: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?w=500',
      dietaryType: 'Veg',
      isAvailable: true,
      prepTimeMinutes: 15,
      recipe: [
        { inventoryItem: invMap['Paneer (Cottage Cheese)'], quantityRequired: 0.25 },
        { inventoryItem: invMap['Pure Butter'], quantityRequired: 0.05 },
        { inventoryItem: invMap['Fresh Heavy Cream'], quantityRequired: 0.05 },
      ],
      customizationOptions: {
        spiceLevels: ['Mild', 'Medium', 'Spicy'],
        addOns: [{ name: 'Extra Paneer Cubes', price: 70 }, { name: 'Kasturi Methi Garnish', price: 20 }],
      },
    },
    {
      name: 'Awadhi Chicken Dum Biryani',
      category: catMap['Mains'],
      price: 390,
      description: 'Long-grain basmati rice layered with spiced chicken, saffron, and fried onions',
      imageUrl: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500',
      dietaryType: 'Non-Veg',
      isAvailable: true,
      prepTimeMinutes: 20,
      recipe: [
        { inventoryItem: invMap['Basmati Rice (Aged)'], quantityRequired: 0.25 },
        { inventoryItem: invMap['Chicken Breast (Boneless)'], quantityRequired: 0.25 },
        { inventoryItem: invMap['Pure Butter'], quantityRequired: 0.04 },
        { inventoryItem: invMap['Royal Garam Masala Blend'], quantityRequired: 0.02 },
      ],
      customizationOptions: {
        spiceLevels: ['Medium', 'Spicy', 'Extra Spicy'],
        addOns: [{ name: 'Mirchi Ka Salan & Raita', price: 40 }, { name: 'Boiled Egg (2 Pcs)', price: 40 }],
      },
    },

    // Breads
    {
      name: 'Garlic Butter Naan',
      category: catMap['Breads'],
      price: 75,
      description: 'Leavened flatbread brushed with crushed garlic and melted churned butter',
      imageUrl: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=500',
      dietaryType: 'Veg',
      isAvailable: true,
      prepTimeMinutes: 8,
      recipe: [
        { inventoryItem: invMap['Wheat Flour / Maida'], quantityRequired: 0.12 },
        { inventoryItem: invMap['Pure Butter'], quantityRequired: 0.03 },
      ],
      customizationOptions: {
        spiceLevels: ['Mild'],
        addOns: [{ name: 'Chili Flakes Sprinkled', price: 15 }, { name: 'Extra Cheese Stuffed', price: 50 }],
      },
    },
    {
      name: 'Tandoori Roti (Butter)',
      category: catMap['Breads'],
      price: 45,
      description: 'Crisp whole wheat bread baked in clay tandoor with fresh butter',
      imageUrl: 'https://images.unsplash.com/photo-1533777857889-4be7c70b33f7?w=500',
      dietaryType: 'Veg',
      isAvailable: true,
      prepTimeMinutes: 6,
      recipe: [
        { inventoryItem: invMap['Wheat Flour / Maida'], quantityRequired: 0.1 },
        { inventoryItem: invMap['Pure Butter'], quantityRequired: 0.015 },
      ],
      customizationOptions: {
        spiceLevels: ['Mild'],
        addOns: [],
      },
    },

    // Desserts
    {
      name: 'Sizzling Brownie with Vanilla Ice Cream',
      category: catMap['Desserts'],
      price: 250,
      description: 'Gooey dark chocolate brownie served on a smoking sizzler plate with hot fudge',
      imageUrl: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500',
      dietaryType: 'Veg',
      isAvailable: true,
      prepTimeMinutes: 8,
      recipe: [
        { inventoryItem: invMap['Dark Chocolate / Cocoa'], quantityRequired: 0.1 },
        { inventoryItem: invMap['Vanilla Ice Cream Tub'], quantityRequired: 0.09 },
      ],
      customizationOptions: {
        spiceLevels: ['Mild'],
        addOns: [{ name: 'Extra Hot Fudge Shot', price: 40 }, { name: 'Roasted Almond Slivers', price: 30 }],
      },
    },
    {
      name: 'Shahi Gulab Jamun (2 Pcs)',
      category: catMap['Desserts'],
      price: 150,
      description: 'Warm khoya dumplings steeped in saffron, rose water, and green cardamom syrup',
      imageUrl: 'https://images.unsplash.com/photo-1589119908995-c6837fa14d48?w=500',
      dietaryType: 'Veg',
      isAvailable: true,
      prepTimeMinutes: 5,
      recipe: [
        { inventoryItem: invMap['Dairy Milk'], quantityRequired: 0.1 },
        { inventoryItem: invMap['Pure Butter'], quantityRequired: 0.02 },
      ],
      customizationOptions: {
        spiceLevels: ['Mild'],
        addOns: [{ name: 'Add Vanilla Ice Cream Scoop', price: 60 }],
      },
    },

    // Beverages
    {
      name: 'Iced Hazelnut Frappé',
      category: catMap['Beverages'],
      price: 195,
      description: 'Double espresso blended with cold milk, hazelnut praline, and whipped cream',
      imageUrl: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?w=500',
      dietaryType: 'Veg',
      isAvailable: true,
      prepTimeMinutes: 6,
      recipe: [
        { inventoryItem: invMap['Espresso Coffee Beans'], quantityRequired: 0.025 },
        { inventoryItem: invMap['Dairy Milk'], quantityRequired: 0.2 },
      ],
      customizationOptions: {
        spiceLevels: ['Mild'],
        addOns: [{ name: 'Extra Espresso Shot', price: 40 }, { name: 'Oat Milk Substitute', price: 50 }],
      },
    },
    {
      name: 'Fresh Mint Virgin Mojito',
      category: catMap['Beverages'],
      price: 160,
      description: 'Muddled garden mint, sparkling soda, fresh lime juice, and raw cane sugar',
      imageUrl: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=500',
      dietaryType: 'Vegan',
      isAvailable: true,
      prepTimeMinutes: 5,
      recipe: [
        { inventoryItem: invMap['Fresh Mint & Coriander'], quantityRequired: 0.04 },
      ],
      customizationOptions: {
        spiceLevels: ['Mild'],
        addOns: [{ name: 'Extra Crushed Ice', price: 0 }, { name: 'Ginger Twist', price: 20 }],
      },
    },
  ];

  const menuItems = await MenuItem.create(menuItemsData);
  console.log(`[Seed] Seeded ${menuItems.length} menu items.`);

  // 7. Create Sample Completed Orders to populate Manager Analytics
  const sampleOrders = [
    {
      orderNumber: 'ORD-20261115-0001',
      orderType: 'Dine-In',
      table: tables[0]._id,
      waiter: users[2]._id,
      items: [
        {
          menuItem: menuItems[0]._id,
          name: menuItems[0].name,
          price: menuItems[0].price,
          quantity: 2,
          spiceLevel: 'Medium',
          itemStatus: 'Served',
        },
        {
          menuItem: menuItems[6]._id,
          name: menuItems[6].name,
          price: menuItems[6].price,
          quantity: 2,
          spiceLevel: 'Mild',
          itemStatus: 'Served',
        },
      ],
      orderStatus: 'Completed',
      kitchenTimer: {
        startedAt: new Date(Date.now() - 45 * 60 * 1000),
        readyAt: new Date(Date.now() - 30 * 60 * 1000),
        servedAt: new Date(Date.now() - 25 * 60 * 1000),
      },
      subtotal: 730,
      discount: { type: 'percentage', value: 10, amount: 73 },
      taxes: { cgst: 16.43, sgst: 16.43, totalTax: 32.86 },
      grandTotal: 689.86,
      payment: {
        method: 'UPI',
        paidAt: new Date(Date.now() - 20 * 60 * 1000),
        status: 'Paid',
      },
    },
    {
      orderNumber: 'ORD-20261115-0002',
      orderType: 'Takeaway',
      waiter: users[2]._id,
      items: [
        {
          menuItem: menuItems[3]._id,
          name: menuItems[3].name,
          price: menuItems[3].price,
          quantity: 1,
          spiceLevel: 'Medium',
          itemStatus: 'Served',
        },
        {
          menuItem: menuItems[6]._id,
          name: menuItems[6].name,
          price: menuItems[6].price,
          quantity: 3,
          spiceLevel: 'Mild',
          itemStatus: 'Served',
        },
      ],
      orderStatus: 'Completed',
      kitchenTimer: {
        startedAt: new Date(Date.now() - 75 * 60 * 1000),
        readyAt: new Date(Date.now() - 60 * 60 * 1000),
        servedAt: new Date(Date.now() - 55 * 60 * 1000),
      },
      subtotal: 655,
      discount: { type: 'percentage', value: 0, amount: 0 },
      taxes: { cgst: 16.38, sgst: 16.38, totalTax: 32.76 },
      grandTotal: 687.76,
      payment: {
        method: 'Card',
        paidAt: new Date(Date.now() - 50 * 60 * 1000),
        status: 'Paid',
      },
    },
  ];

  await Order.create(sampleOrders);
  console.log(`[Seed] Seeded sample orders for analytics.`);

  // 8. Create Sample Reservation
  await Reservation.create({
    customerName: 'Vikram Malhotra',
    customerPhone: '+91 99887 76655',
    partySize: 4,
    reservationTime: new Date(Date.now() + 2 * 60 * 60 * 1000), // In 2 hours
    table: tables[8]._id, // P-03
    status: 'Confirmed',
    specialNotes: 'Anniversary celebration. Window/Patio seating requested.',
  });
  console.log('[Seed] Seeded sample reservations.');

  console.log('[Seed] ✅ Database seeding finished successfully!');
};

// If run directly via CLI: node seed.js
if (require.main === module) {
  connectDB()
    .then(async () => {
      await seedData();
      process.exit(0);
    })
    .catch((err) => {
      console.error('[Seed] Error during seeding:', err);
      process.exit(1);
    });
}

module.exports = seedData;
