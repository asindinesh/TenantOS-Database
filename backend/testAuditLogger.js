
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const connectMasterDB = require("./config/masterDB");
const getTenantDB = require("./config/tenantDB");
const logTenantActivity = require("./config/auditLogger");

const testAuditLogger = async () => {
    try {
        await connectMasterDB();

        // Select ABC tenant database
        const abcDB = await getTenantDB("abc");

        // Record tenant activities
        await logTenantActivity(
            abcDB,
            "T001",
            "USER_CREATED",
            "A new user was created"
        );

        await logTenantActivity(
            abcDB,
            "T001",
            "PROJECT_UPDATED",
            "Project details were updated"
        );

        // Read audit logs
        const logs = await abcDB.db
            .collection("audit_logs")
            .find({ tenantId: "T001" })
            .sort({ timestamp: -1 })
            .toArray();

        console.log("\n--- ABC Tenant Audit History ---");

        logs.forEach((log, index) => {
            console.log(`\nActivity ${index + 1}`);
            console.log("Action:", log.action);
            console.log("Details:", log.details);
            console.log("Time:", log.timestamp);
        });

        console.log("\nAudit logging test completed!");

    } catch (error) {
        console.error("Test failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

testAuditLogger();
