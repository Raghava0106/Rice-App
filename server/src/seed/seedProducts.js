// Run with: npm run seed
// Populates the database with sample rice products + a default admin account.
import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import Product from "../models/Product.js";
import User from "../models/User.js";

dotenv.config();

const products = [
  {
    name: "Royal Basmati Rice",
    riceType: "Basmati",
    description: "Long-grain aromatic basmati rice, aged for extra-long grains and fragrance. Export quality.",
    origin: "Punjab, India",
    exportGrade: true,
    variants: [
      { label: "1kg", price: 180, stock: 500 },
      { label: "5kg", price: 850, stock: 300 },
      { label: "25kg bag", price: 4000, stock: 100 },
    ],
  },
  {
    name: "Premium Sona Masoori",
    riceType: "Sona Masoori",
    description: "Light, aromatic, medium-grain rice — ideal for daily meals. Low starch content.",
    origin: "Andhra Pradesh, India",
    exportGrade: true,
    variants: [
      { label: "5kg", price: 450, stock: 400 },
      { label: "25kg bag", price: 2100, stock: 150 },
    ],
  },
  {
    name: "Ponni Rice",
    riceType: "Ponni",
    description: "Short-grain rice popular in South Indian households, great for idli, dosa batter and daily cooking.",
    origin: "Tamil Nadu, India",
    exportGrade: false,
    variants: [
      { label: "5kg", price: 400, stock: 350 },
      { label: "25kg bag", price: 1900, stock: 120 },
    ],
  },
  {
    name: "Idli Rice",
    riceType: "Idli Rice",
    description: "Parboiled short-grain rice specially suited for soft idlis and dosas.",
    origin: "Tamil Nadu, India",
    variants: [
      { label: "5kg", price: 380, stock: 250 },
      { label: "25kg bag", price: 1800, stock: 100 },
    ],
  },
  {
    name: "Organic Brown Rice",
    riceType: "Brown Rice",
    description: "Unpolished, high-fibre whole grain rice. Popular with health-conscious and export buyers.",
    origin: "Karnataka, India",
    exportGrade: true,
    variants: [
      { label: "1kg", price: 150, stock: 300 },
      { label: "5kg", price: 700, stock: 200 },
    ],
  },
  {
    name: "Jasmine Rice",
    riceType: "Jasmine",
    description: "Fragrant, slightly sticky long-grain rice popular in South-East Asian export markets.",
    origin: "India (Thai variety cultivated)",
    exportGrade: true,
    variants: [
      { label: "5kg", price: 550, stock: 200 },
      { label: "25kg bag", price: 2600, stock: 80 },
    ],
  },
];

const run = async () => {
  await connectDB();

  await Product.deleteMany();
  await Product.insertMany(products);
  console.log(`Seeded ${products.length} rice products.`);

  const adminEmail = "admin@yourricebusiness.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "Business Admin",
      email: adminEmail,
      password: "ChangeThisPassword123",
      role: "admin",
    });
    console.log(`Admin account created -> ${adminEmail} / ChangeThisPassword123 (change this immediately)`);
  }

  await mongoose.connection.close();
  process.exit(0);
};

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
