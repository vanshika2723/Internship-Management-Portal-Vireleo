require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");

const createAdmin = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);

    let admin = await User.findOne({ email: "admin@vireleo.com" });

    if (admin) {
      admin.fullName = "VIRELEO Admin";
      admin.role = "Admin";
      admin.accountStatus = "Active";
      admin.password = "Admin@12345";

      await admin.save();
    } else {
      await User.create({
        fullName: "VIRELEO Admin",
        email: "admin@vireleo.com",
        password: "Admin@12345",
        role: "Admin",
        accountStatus: "Active",
      });
    }

    console.log("Admin account ready!");
    console.log("Email: admin@vireleo.com");
    console.log("Password: Admin@12345");
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await mongoose.disconnect();
    process.exit();
  }
};

createAdmin();