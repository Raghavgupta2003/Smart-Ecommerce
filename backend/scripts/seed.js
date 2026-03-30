const dotenv = require("dotenv");
const mongoose = require("mongoose");
const User = require("../models/userModel");
const Product = require("../models/productModel");

dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/smart-ecommerce";

const ADMIN_EMAIL = process.env.SEED_ADMIN_EMAIL || "admin@example.com";
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "admin123";
const ADMIN_NAME = process.env.SEED_ADMIN_NAME || "Admin User";

const argAdminOnly = process.argv.includes("--admin-only");

const connectDB = async () => {
  await mongoose.connect(MONGO_URI);
  console.log(`MongoDB connected for seeding: ${mongoose.connection.host}`);
};

const getDateAfterDays = (days) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
};

const ensureAdminUser = async () => {
  const existing = await User.findOne({ email: ADMIN_EMAIL }).select("+password");

  if (!existing) {
    const created = await User.create({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      password: ADMIN_PASSWORD,
      role: "admin",
      isActive: true,
    });

    console.log(`Admin created: ${created.email}`);
    return created;
  }

  let changed = false;

  if (existing.role !== "admin") {
    existing.role = "admin";
    changed = true;
  }

  if (existing.isActive !== true) {
    existing.isActive = true;
    changed = true;
  }

  if (changed) {
    await existing.save();
    console.log(`Admin updated: ${existing.email}`);
  } else {
    console.log(`Admin already exists: ${existing.email}`);
  }

  return existing;
};

const sampleProducts = (adminId) => [
  {
    name: "Smart Milk 1L",
    description: "Fresh milk with expiry-aware discounting",
    price: 100,
    category: "grocery",
    brand: "FarmFresh",
    stock: 40,
    rating: 4.3,
    numReviews: 11,
    soldCount: 24,
    imageUrl: "https://example.com/smart-milk.jpg",
    expiryDate: getDateAfterDays(1),
    createdBy: adminId,
  },
  {
    name: "Smart Bread Pack",
    description: "Whole wheat bread for dynamic expiry pricing",
    price: 80,
    category: "grocery",
    brand: "BakeHouse",
    stock: 55,
    rating: 4.1,
    numReviews: 9,
    soldCount: 18,
    imageUrl: "https://example.com/smart-bread.jpg",
    expiryDate: getDateAfterDays(3),
    createdBy: adminId,
  },
  {
    name: "Smart Juice 1L",
    description: "Fruit juice with near-expiry discount support",
    price: 120,
    category: "grocery",
    brand: "Juicy",
    stock: 60,
    rating: 4.5,
    numReviews: 15,
    soldCount: 29,
    imageUrl: "https://example.com/smart-juice.jpg",
    expiryDate: getDateAfterDays(7),
    createdBy: adminId,
  },
  {
    name: "Urban Tee Classic",
    description: "Fashion t-shirt for try-on and fashion flows",
    price: 799,
    category: "fashion",
    brand: "UrbanWear",
    stock: 45,
    rating: 4.2,
    numReviews: 20,
    soldCount: 33,
    imageUrl: "https://example.com/urban-tee.jpg",
    createdBy: adminId,
  },
];

const seedProducts = async (adminId) => {
  const products = sampleProducts(adminId);

  for (const item of products) {
    const exists = await Product.findOne({ name: item.name });
    if (exists) {
      console.log(`Product already exists: ${item.name}`);
      continue;
    }

    await Product.create(item);
    console.log(`Product seeded: ${item.name}`);
  }
};

const runSeed = async () => {
  try {
    await connectDB();

    const admin = await ensureAdminUser();

    if (!argAdminOnly) {
      await seedProducts(admin._id);
    } else {
      console.log("Skipped product seeding (--admin-only)");
    }

    console.log("Seeding completed successfully");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();
