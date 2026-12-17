
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "1.1.1.1"]);

const connectMasterDB = require("./config/masterDB");
const getTenantDB = require("./config/tenantDB");

const testTenantConnections = async () => {
    try {
        await connectMasterDB();

        // Test ABC Technologies
        const abcDB = await getTenantDB("abc");

        const abcInfo = await abcDB
            .collection("tenant_info")
            .findOne({ tenantId: "T001" });

        console.log("\nABC Technologies:");
        console.log(abcInfo);

        // Test XYZ Solutions
        const xyzDB = await getTenantDB("xyz");

        const xyzInfo = await xyzDB
            .collection("tenant_info")
            .findOne({ tenantId: "T002" });

        console.log("\nXYZ Solutions:");
        console.log(xyzInfo);
        // Test invalid tenant
try {
    await getTenantDB("UNKNOWN");
    console.log("Invalid tenant test: FAIL");
} catch (error) {
    console.log("Invalid tenant test: PASS");
    console.log("Expected error:", error.message);
}

    } 
    catch (error) {
        console.error("Test failed:", error.message);
    } finally {
        await require("mongoose").disconnect();
    }
};

testTenantConnections();
