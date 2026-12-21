
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const connectMasterDB = require("./config/masterDB");
const getTenantDB = require("./config/tenantDB");

const testConnectionReuse = async () => {
    try {
        await connectMasterDB();

        const abcDB1 = await getTenantDB("abc");
        const abcDB2 = await getTenantDB("abc");

        const xyzDB = await getTenantDB("xyz");

        console.log("\n--- Connection Reuse Test ---");

        console.log(
            "ABC connection reused:",
            abcDB1 === abcDB2 ? "PASS" : "FAIL"
        );

        console.log(
            "ABC and XYZ are separate:",
            abcDB1 !== xyzDB ? "PASS" : "FAIL"
        );

        console.log(
            "ABC database:",
            abcDB1.name
        );

        console.log(
            "XYZ database:",
            xyzDB.name
        );

    } catch (error) {
        console.error("Test failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

testConnectionReuse();
