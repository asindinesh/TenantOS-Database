
const initializeTenantDB = async (tenantDB, tenant) => {
    try {
        // Create collections if they do not exist
        const collections = await tenantDB.db
            .listCollections()
            .toArray();

        const existingNames = collections.map(
            collection => collection.name
        );

        const requiredCollections = [
            "users",
            "projects",
            "tasks"
        ];

        for (const name of requiredCollections) {
            if (!existingNames.includes(name)) {
                await tenantDB.db.createCollection(name);
                console.log(`Created collection: ${name}`);
            }
        }

        // Create indexes for faster searches
        await tenantDB.db.collection("users").createIndex(
            { email: 1 },
            { unique: true }
        );

        await tenantDB.db.collection("projects").createIndex(
            { projectId: 1 },
            { unique: true }
        );

        await tenantDB.db.collection("tasks").createIndex(
            { taskId: 1 }
        );

        console.log(
            `Database initialized successfully for ${tenant.companyName}`
        );

        return true;

    } catch (error) {
        console.error("Database initialization failed:", error.message);
        throw error;
    }
};

module.exports = initializeTenantDB;