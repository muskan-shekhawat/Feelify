const { spawn } = require("child_process");
const path = require("path");

const rootDir = __dirname;
const isWin = process.platform === "win32";
const npmCmd = isWin ? "npm.cmd" : "npm";

const services = [
  {
    name: "server",
    color: "\x1b[35m",
    cwd: path.join(rootDir, "server"),
    args: ["run", "dev"],
  },
  {
    name: "client",
    color: "\x1b[36m",
    cwd: path.join(rootDir, "client"),
    args: ["run", "dev"],
  },
];

const resetColor = "\x1b[0m";
const children = [];
let shuttingDown = false;

function prefixLines(name, color, stream, chunk) {
  const lines = chunk.toString().split(/\r?\n/);
  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (line.length === 0 && i === lines.length - 1) continue;
    stream.write(`${color}[${name}]${resetColor} ${line}\n`);
  }
}

function killChildTree(child, signal) {
  if (!child || child.killed || !child.pid) return;
  try {
    if (!isWin) {
      // Kill entire process group so watched server and Vite terminate cleanly
      process.kill(-child.pid, signal);
    } else {
      child.kill(signal);
    }
  } catch {
    try {
      child.kill(signal);
    } catch {
      // Process already exited
    }
  }
}

function shutdown(signal = "SIGINT") {
  if (shuttingDown) return;
  shuttingDown = true;
  for (const child of children) {
    killChildTree(child, signal);
  }
  setTimeout(() => process.exit(0), 200);
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

for (const svc of services) {
  const child = spawn(npmCmd, svc.args, {
    cwd: svc.cwd,
    env: process.env,
    detached: !isWin,
    stdio: ["ignore", "pipe", "pipe"],
  });

  children.push(child);

  child.stdout.on("data", (chunk) =>
    prefixLines(svc.name, svc.color, process.stdout, chunk)
  );
  child.stderr.on("data", (chunk) =>
    prefixLines(svc.name, svc.color, process.stderr, chunk)
  );

  child.on("exit", (code, signal) => {
    if (!shuttingDown) {
      console.error(
        `${svc.color}[${svc.name}]${resetColor} exited (${signal || code})`
      );
      shutdown("SIGTERM");
    }
  });
}
