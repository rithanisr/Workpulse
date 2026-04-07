"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const dburl = process.env.MONGO_URI;
const connectDB = async () => {
    try {
        await mongoose_1.default.connect(dburl);
        console.log("DB is connected");
    }
    catch (err) {
        console.error("Failed to connectDB", err);
    }
};
exports.default = connectDB;
