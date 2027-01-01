
const Tenant = require("../models/Tenant");

const updateTenantStatus = async (tenantId, newStatus) => {
    try {
        // Validate status
        if (!["active", "inactive"].includes(newStatus)) {
            throw new Error("Status must be active or inactive");
        }

        // Find and update tenant
        const tenant = await Tenant.findOneAndUpdate(
            { tenantId },
            { $set: { status: newStatus } },
            {
                new: true,
                runValidators: true
            }
        );

        if (!tenant) {
            throw new Error("Tenant not found");
        }

        console.log(
            `${tenant.companyName} status updated to ${tenant.status}`
        );

        return tenant;

    } catch (error) {
        console.error("Tenant status error:", error.message);
        throw error;
    }
};

module.exports = updateTenantStatus;
