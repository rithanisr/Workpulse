"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = require("mongoose");
const SystemStateSchema = new mongoose_1.Schema({
    key: { type: String, required: true, unique: true },
    value: { type: String },
});
const SystemState = (0, mongoose_1.model)('system_state', SystemStateSchema);
exports.default = SystemState;
