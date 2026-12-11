const dns = require("node:dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const connectMasterDB = require("./config/masterDB");
const Tenant = require("./models/Tenant");

const startServer = async () => {
    try {
        // Connect to Master Database
        await connectMasterDB();

        // Get all registered tenants
        const tenants = await Tenant.find();

        console.log("\nCreating Tenant Databases...\n");

        for (const tenant of tenants) {

            // Validate database name
            if (!/^tenant_[a-z0-9_]+$/i.test(tenant.databaseName)) {
                throw new Error(
                    `Invalid database name for ${tenant.tenantId}`
                );
            }

            // Connect to the tenant database
            const tenantDB = mongoose.connection.useDb(
                tenant.databaseName,
                { useCache: true }
            );

            // Create a metadata collection and document
            await tenantDB.db.collection("tenant_info").updateOne(
                { tenantId: tenant.tenantId },
                {
                    $set: {
                        tenantId: tenant.tenantId,
                        companyName: tenant.companyName
                    }
                },
                { upsert: true }
            );

            console.log(
                `Database ready: ${tenant.databaseName}`
            );
        }

        console.log("\nAll tenant databases are ready!");

    } catch (error) {
        console.error("Error:", error.message);
    }
};

startServer();