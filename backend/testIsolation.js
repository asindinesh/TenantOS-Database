
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const connectMasterDB = require("./config/masterDB");
const getTenantDB = require("./config/tenantDB");

const testIsolation = async () => {
    try {
        await connectMasterDB();

        const abcDB = await getTenantDB("abc");
        const xyzDB = await getTenantDB("xyz");

        const abcCollection = abcDB.db.collection("isolation_test_records");
        const xyzCollection = xyzDB.db.collection("isolation_test_records");

        // Add test records to separate tenant databases
        await abcCollection.updateOne(
            { testKey: "tenantos-abc-test" },
            {
                $set: {
                    testKey: "tenantos-abc-test",
                    tenantId: "T001",
                    companyName: "ABC Technologies"
                }
            },
            { upsert: true }
        );

        await xyzCollection.updateOne(
            { testKey: "tenantos-xyz-test" },
            {
                $set: {
                    testKey: "tenantos-xyz-test",
                    tenantId: "T002",
                    companyName: "XYZ Solutions"
                }
            },
            { upsert: true }
        );

        // Check that each database contains only its own test record
        const abcOwn = await abcCollection.findOne({
            testKey: "tenantos-abc-test"
        });

        const abcForeign = await abcCollection.findOne({
            testKey: "tenantos-xyz-test"
        });

        const xyzOwn = await xyzCollection.findOne({
            testKey: "tenantos-xyz-test"
        });

        const xyzForeign = await xyzCollection.findOne({
            testKey: "tenantos-abc-test"
        });

        console.log("\n--- Tenant Isolation Test ---");

        console.log(
            "ABC can access its own record:",
            abcOwn ? "PASS" : "FAIL"
        );

        console.log(
            "ABC cannot access XYZ record:",
            !abcForeign ? "PASS" : "FAIL"
        );

        console.log(
            "XYZ can access its own record:",
            xyzOwn ? "PASS" : "FAIL"
        );

        console.log(
            "XYZ cannot access ABC record:",
            !xyzForeign ? "PASS" : "FAIL"
        );

        console.log("\nIsolation test completed.");

        // Remove only the test records created above
        await abcCollection.deleteOne({ testKey: "tenantos-abc-test" });
        await xyzCollection.deleteOne({ testKey: "tenantos-xyz-test" });

    } catch (error) {
        console.error("Isolation test failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

testIsolation();