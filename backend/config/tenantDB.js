
const mongoose = require("mongoose");
const Tenant = require("../models/Tenant");

const getTenantDB = async (identifier) => {
    // Ensure master database is connected
    if (mongoose.connection.readyState !== 1) {
        throw new Error("Master database is not connected");
    }

    // Find an active tenant using ID or subdomain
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

    // Select and cache the tenant database
    const tenantDB = mongoose.connection.useDb(
        tenant.databaseName,
        { useCache: true }
    );

    console.log(`Selected database: ${tenant.databaseName}`);

    return tenantDB;
};

module.exports = getTenantDB;
