
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const connectMasterDB = require("./config/masterDB");
const getTenantDB = require("./config/tenantDB");
const Tenant = require("./models/Tenant");
const initializeTenantDB = require("./config/initializeTenantDB");

const testInitialization = async () => {
    try {
        await connectMasterDB();

        const tenant = await Tenant.findOne({
            tenantId: "T001",
            status: "active"
        });

        if (!tenant) {
            throw new Error("ABC tenant not found");
        }

        const abcDB = await getTenantDB("abc");

        await initializeTenantDB(abcDB, tenant);

        console.log("\n--- Collection Verification ---");

        const collections = await abcDB.db
            .listCollections()
            .toArray();

        for (const name of ["users", "projects", "tasks"]) {
            const exists = collections.some(
                collection => collection.name === name
            );

            console.log(
                `${name} collection:`,
                exists ? "PASS" : "FAIL"
            );
        }

    } catch (error) {
        console.error("Test failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

testInitialization();