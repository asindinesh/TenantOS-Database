
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const connectMasterDB = require("./config/masterDB");
const Tenant = require("./models/Tenant");
const getTenantDB = require("./config/tenantDB");
const updateTenantStatus = require("./config/tenantStatus");

const testTenantStatus = async () => {
    let originalStatus;

    try {
        await connectMasterDB();

        const tenant = await Tenant.findOne({
            tenantId: "T002"
        });

        if (!tenant) {
            throw new Error("Tenant T002 not found");
        }

        originalStatus = tenant.status;

        console.log("\n--- Tenant Status Test ---");

        // Deactivate tenant
        await updateTenantStatus("T002", "inactive");

        // Check that inactive tenant cannot access its database
        try {
            await getTenantDB("xyz");
            console.log("Inactive tenant access test: FAIL");
        } catch (error) {
            console.log("Inactive tenant access test: PASS");
            console.log("Expected:", error.message);
        }

        // Reactivate tenant
        await updateTenantStatus("T002", "active");

        // Check that active tenant can access its database
        const tenantDB = await getTenantDB("xyz");

        await tenantDB.db.command({ ping: 1 });

        console.log("Reactivated tenant access test: PASS");

    } catch (error) {
        console.error("Test failed:", error.message);

    } finally {
        // Restore the original tenant status
        if (originalStatus) {
            await Tenant.updateOne(
                { tenantId: "T002" },
                { $set: { status: originalStatus } }
            );
            console.log("Original tenant status restored.");
        }

        await mongoose.disconnect();
    }
};

testTenantStatus();
