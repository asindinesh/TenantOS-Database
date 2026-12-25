
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const connectMasterDB = require("./config/masterDB");
const Tenant = require("./models/Tenant");
const getTenantDB = require("./config/tenantDB");
const initializeTenantDB = require("./config/initializeTenantDB");

const registerTenant = async ({
    tenantId,
    companyName,
    subdomain,
    databaseName
}) => {
    if (!tenantId || !companyName || !subdomain || !databaseName) {
        throw new Error("All tenant fields are required");
    }

    if (!/^T\d{3,}$/.test(tenantId)) {
        throw new Error("Invalid tenant ID format");
    }

    if (!/^[a-z0-9-]+$/.test(subdomain)) {
        throw new Error("Invalid subdomain");
    }

    if (!/^tenant_[a-z0-9_]+$/.test(databaseName)) {
        throw new Error("Invalid database name");
    }

    const existing = await Tenant.findOne({
        $or: [
            { tenantId },
            { subdomain },
            { databaseName }
        ]
    });

    if (existing) {
        throw new Error("Tenant ID, subdomain, or database already exists");
    }

    const tenant = await Tenant.create({
        tenantId,
        companyName,
        subdomain,
        databaseName,
        status: "active"
    });

    const tenantDB = await getTenantDB(tenantId);

    await tenantDB.db.collection("tenant_info").updateOne(
        { tenantId },
        {
            $set: {
                tenantId,
                companyName,
                subdomain
            }
        },
        { upsert: true }
    );

    await initializeTenantDB(tenantDB, tenant);

    console.log(`Tenant registered successfully: ${companyName}`);
};

const start = async () => {
    try {
        await connectMasterDB();

        await registerTenant({
            tenantId: "T003",
            companyName: "Demo Technologies",
            subdomain: "demo",
            databaseName: "tenant_demo"
        });

    } catch (error) {
        console.error("Registration failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

start();