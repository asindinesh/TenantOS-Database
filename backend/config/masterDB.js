const mongoose = require("mongoose");
require("dotenv").config();

const connectMasterDB = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI);
        console.log("Master MongoDB connected successfully!");
    } catch (error) {
        console.error("MongoDB connection failed:", error.message);
        process.exit(1);
    }
};

module.exports = connectMasterDB;