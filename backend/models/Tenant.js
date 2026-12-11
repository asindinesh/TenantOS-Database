const mongoose = require("mongoose");

const tenantSchema = new mongoose.Schema(
    {
        tenantId: {
            type: String,
            required: true,
            unique: true
        },

        companyName: {
            type: String,
            required: true
        },

        subdomain: {
            type: String,
            required: true,
            unique: true
        },

        databaseName: {
            type: String,
            required: true
        },

        status: {
            type: String,
            enum: ["active", "inactive"],
            default: "active"
        }
    },
    {
        timestamps: true
    }
);

const Tenant = mongoose.model("Tenant", tenantSchema);

module.exports = Tenant;