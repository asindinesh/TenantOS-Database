
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const connectMasterDB = require("./config/masterDB");
const Tenant = require("./models/Tenant");
const getTenantDB = require("./config/tenantDB");

const checkTenantHealth = async () => {
    try {
        await connectMasterDB();

        const tenants = await Tenant.find({
            status: "active"
        });

        console.log("\n========== TENANT HEALTH REPORT ==========\n");

        if (tenants.length === 0) {
            console.log("No active tenants found.");
            return;
        }

        for (const tenant of tenants) {
            console.log("------------------------------------------");
            console.log("Company:", tenant.companyName);
            console.log("Tenant ID:", tenant.tenantId);
            console.log("Database:", tenant.databaseName);

            try {
                const tenantDB = await getTenantDB(tenant.tenantId);

                // Check database accessibility
                await tenantDB.db.command({ ping: 1 });

                console.log("Database Status: HEALTHY");

                // Get all collections
                const collections = await tenantDB.db
                    .listCollections()
                    .toArray();

                console.log("Total Collections:", collections.length);

                let totalDocuments = 0;

                for (const collection of collections) {
                    const count = await tenantDB.db
                        .collection(collection.name)
                        .countDocuments();

                    totalDocuments += count;

                    console.log(
                        `${collection.name}: ${count} documents`
                    );
                }

                console.log("Total Documents:", totalDocuments);

            } catch (error) {
                console.log("Database Status: UNAVAILABLE");
                console.log("Error:", error.message);
            }
        }

        console.log("\n========== REPORT COMPLETED ==========");

    } catch (error) {
        console.error("Health check failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

checkTenantHealth();
