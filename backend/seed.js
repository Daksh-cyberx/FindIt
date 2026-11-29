require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Item = require("./models/Item");
const Claim = require("./models/Claim");

const daysAgo = (days) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d;
};

const seedData = async () => {
  try {
    await connectDB();

    await Promise.all([
      Claim.deleteMany({}),
      Item.deleteMany({}),
      User.deleteMany({}),
    ]);

    const [student1, student2, adminUser] = await User.create([
      {
        name: "Aarav Sharma",
        email: "aarav@campus.edu",
        password: "password123",
        role: "user",
        campusId: "STU-2026-101",
      },
      {
        name: "Priya Nair",
        email: "priya@campus.edu",
        password: "password123",
        role: "user",
        campusId: "STU-2026-204",
      },
      {
        name: "Campus Security Officer",
        email: "security@campus.edu",
        password: "password123",
        role: "admin",
        campusId: "SEC-001",
      },
    ]);

    const items = await Item.create([
      {
        type: "lost",
        title: "Black Apple AirPods Pro Case",
        description:
          "Lost inside the 2nd floor reading hall near window seat 14. Has a small blue sticker on the back.",
        category: "Electronics",
        place: "Main Library",
        date: daysAgo(2),
        photoUrl: "",
        status: "open",
        postedBy: student1._id,
      },
      {
        type: "found",
        title: "Apple AirPods Case with Blue Sticker",
        description:
          "Found on a desk on the 2nd floor of Main Library. Handed to front desk / holding safely.",
        category: "Electronics",
        place: "Main Library",
        date: daysAgo(1),
        photoUrl: "",
        status: "open",
        postedBy: student2._id,
      },
      {
        type: "found",
        title: "Student ID Card - CS Department",
        description: "Found near the main gate coffee kiosk.",
        category: "ID & Cards",
        place: "Campus Cafeteria",
        date: daysAgo(3),
        photoUrl: "",
        status: "open",
        postedBy: student2._id,
      },
      {
        type: "lost",
        title: "Blue Scientific Calculator fx-991EX",
        description: "Left behind after Calculus lab in Room 302.",
        category: "Electronics",
        place: "Academic Block B",
        date: daysAgo(4),
        photoUrl: "",
        status: "open",
        postedBy: student2._id,
      },
      {
        type: "found",
        title: "Silver Keychain with Hostel Key",
        description: "Found near basketball court bench.",
        category: "Keys",
        place: "Sports Complex",
        date: daysAgo(2),
        photoUrl: "",
        status: "open",
        postedBy: student1._id,
      },
    ]);

    console.log(
      `Seeded ${3} users and ${items.length} items successfully.\n` +
        `Demo Student: aarav@campus.edu / password123\n` +
        `Demo Finder:  priya@campus.edu / password123\n` +
        `Demo Admin:   security@campus.edu / password123`
    );

    await mongoose.connection.close();
  } catch (err) {
    console.error("Seed failed:", err);
    process.exit(1);
  }
};

seedData();
