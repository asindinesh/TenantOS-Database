
const dns = require("node:dns");
dns.setServers(["8.8.8.8", "1.1.1.1"]);

const mongoose = require("mongoose");
const connectMasterDB = require("./config/masterDB");
const getTenantDB = require("./config/tenantDB");

const runCRUDOperations = async () => {
    try {
        await connectMasterDB();

        // Select ABC Technologies database
        const abcDB = await getTenantDB("abc");

        const collection = abcDB.db.collection("internship_tasks");

        // CREATE
        await collection.updateOne(
            { taskId: "TASK001" },
            {
                $set: {
                    taskId: "TASK001",
                    title: "Tenant Database CRUD",
                    status: "In Progress"
                }
            },
            { upsert: true }
        );
        console.log("CREATE: Task saved successfully");

        // READ
        const task = await collection.findOne({ taskId: "TASK001" });
        console.log("READ:", task);

        // UPDATE
        await collection.updateOne(
            { taskId: "TASK001" },
            { $set: { status: "Completed" } }
        );
        console.log("UPDATE: Task status updated");

        // Verify update
        const updatedTask = await collection.findOne({
            taskId: "TASK001"
        });
        console.log("Updated task:", updatedTask);

        // DELETE
        await collection.deleteOne({ taskId: "TASK001" });
        console.log("DELETE: Test task removed");

    } catch (error) {
        console.error("CRUD operation failed:", error.message);
    } finally {
        await mongoose.disconnect();
    }
};

runCRUDOperations();
