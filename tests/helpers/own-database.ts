import { randomUUID } from "node:crypto";

// Test files run at the same time, so each one gets a database of its own.
process.env.MONGODB_URI = process.env.MONGODB_URI!.replace("wedvibe-unit", `wedvibe-unit-${randomUUID().slice(0, 8)}`);
