import { randomUUID } from "node:crypto";

// Test files run at the same time, so each one gets a database of its own.
process.env.MONGODB_URI = process.env.MONGODB_URI!.replace("celora-unit", `celora-unit-${randomUUID().slice(0, 8)}`);
