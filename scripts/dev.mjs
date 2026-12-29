import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { resolve } from "node:path";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const children = [];
let stopping = false;
const pause = (milliseconds) => new Promise((resolvePause) => setTimeout(resolvePause, milliseconds));

const stopAll = (exitCode) => {
    if (stopping) return;
    stopping = true;
    for (const child of children) child.kill("SIGTERM");
    process.exitCode = exitCode;
};

const startService = (service) => {
    const child = spawn(process.execPath, service.args, {
        cwd: service.cwd,
        env: process.env,
        stdio: "inherit"
    });
    children.push(child);

    child.on("error", (error) => {
        console.error(`${service.name} could not start: ${error.message}`);
        stopAll(1);
    });

    child.on("exit", (code, signal) => {
        if (stopping) return;
        const exitCode = code ?? (signal ? 1 : 0);
        if (exitCode !== 0) console.error(`${service.name} stopped with exit code ${exitCode}.`);
        stopAll(exitCode);
    });
    return child;
};

const waitForBackend = async (backend) => {
    const deadline = Date.now() + 60_000;
    while (!stopping && Date.now() < deadline) {
        if (backend.exitCode !== null) return false;
        if (await backendIsReady()) return true;
        await pause(500);
    }
    return false;
};

const backendIsReady = async () => {
    try {
        const response = await fetch("http://127.0.0.1:8080/api/health", {
            signal: AbortSignal.timeout(1_000)
        });
        return response.ok;
    } catch {
        return false;
    }
};

process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));

const frontendService = {
    name: "Frontend",
    cwd: resolve(projectRoot, "Frontend"),
    args: ["node_modules/vite/bin/vite.js"]
};

if (await backendIsReady()) {
    console.log("Using the backend already listening on port 8080.");
    startService(frontendService);
} else {
    const backend = startService({
        name: "Backend",
        cwd: resolve(projectRoot, "Backend"),
        args: ["--watch", "server.js"]
    });

    if (await waitForBackend(backend)) {
        startService(frontendService);
    } else if (!stopping) {
        console.error("Backend did not become ready. Check its startup output above.");
        stopAll(1);
    }
}
