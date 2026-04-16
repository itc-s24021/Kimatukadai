import { serve } from "@hono/node-server";
import { createServer } from "node:net";
import app from "./index";
const requestedPort = Number.parseInt(process.env.PORT || "3000", 10);
const basePort = Number.isNaN(requestedPort) ? 3000 : requestedPort;
async function isPortAvailable(port) {
    return new Promise((resolve) => {
        const checker = createServer();
        checker.once("error", () => {
            resolve(false);
        });
        checker.once("listening", () => {
            checker.close(() => resolve(true));
        });
        checker.listen(port, "0.0.0.0");
    });
}
async function findAvailablePort(startPort, maxTry = 20) {
    for (let index = 0; index <= maxTry; index += 1) {
        const candidatePort = startPort + index;
        const available = await isPortAvailable(candidatePort);
        if (available) {
            return candidatePort;
        }
    }
    throw new Error(`No available port found from ${startPort} to ${startPort + maxTry}`);
}
async function startServer() {
    const port = await findAvailablePort(basePort);
    if (port !== basePort) {
        console.warn(`⚠️ Port ${basePort} is in use. Switched to ${port}.`);
    }
    serve({ fetch: app.fetch, port }, (info) => {
        console.log(`🚀 Server is running on http://localhost:${info.port}`);
    });
}
startServer().catch((error) => {
    console.error("Failed to start server:", error);
    process.exit(1);
});
//# sourceMappingURL=server.js.map