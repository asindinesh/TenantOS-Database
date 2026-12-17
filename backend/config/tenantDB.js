
const mongoose = require("mongoose");
const Tenant = require("../models/Tenant");

const getTenantDB = async (identifier) => {
    try {
        // Check master database connection
        if (mongoose.connection.readyState !== 1) {
            throw new Error("Master database is not connected");
        }

        // Validate input
        if (
            typeof identifier !== "string" ||
            !/^[a-zA-Z0-9_-]+$/.test(identifier)
        ) {
            throw new Error("Invalid tenant identifier");
        }

        // Find active tenant
        const tenant = await Tenant.findOne({
            $or: [
                { tenantId: identifier },
                { subdomain: identifier }
            ],
            status: "active"
        });

        if (!tenant) {
            throw new Error("Tenant not found or inactive");
        }

        // Validate database name
        if (!/^tenant_[a-z0-9_]+$/i.test(tenant.databaseName)) {
            throw new Error("Invalid tenant database name");
        }

        // Select tenant database
        const tenantDB = mongoose.connection.useDb(
            tenant.databaseName,
            { useCache: true }
        );

        console.log(`Connected to tenant database: ${tenant.databaseName}`);

        return tenantDB;

    } catch (error) {
        console.error("Tenant database error:", error.message);
        throw error;
    }
};

module.exports = getTenantDB;
