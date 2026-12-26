
const logTenantActivity = async (
    tenantDB,
    tenantId,
    action,
    details
) => {
    try {
        const auditCollection = tenantDB.db.collection("audit_logs");

        // Create an index for faster searches
        await auditCollection.createIndex({
            tenantId: 1,
            timestamp: -1
        });

        const auditRecord = {
            tenantId,
            action,
            details,
            timestamp: new Date()
        };

        await auditCollection.insertOne(auditRecord);

        console.log(`Audit log saved: ${action}`);

        return auditRecord;

    } catch (error) {
        console.error("Audit logging failed:", error.message);
        throw error;
    }
};

module.exports = logTenantActivity;
