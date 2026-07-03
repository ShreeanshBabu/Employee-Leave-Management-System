require("dotenv").config();
const mongoose = require("mongoose");
const Employee = require("../models/Employee");

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);
    await Employee.deleteMany({});

    const manager = await Employee.create({
        name: "Asha Manager", email: "manager@demo.com", password: "password@123",
        department: "Engineering", role: "manager",
    });

    await Employee.create({
        name: "Ravi Employee", email: "employee@dema.com", password: "password@123",
        department: "Engineering", role: "employee", manager: manager._id,
    });

    console.log("Seeded demo users:\n manager@demo.com / password@123\n employee@demo.com / password@123");
    process.exit(0);
}

seed();