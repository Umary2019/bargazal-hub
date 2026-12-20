import { execFileSync } from "node:child_process";
import { cpSync, existsSync, mkdirSync, rmSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const academy = resolve(root, "apps/academy");
const destination = resolve(root, "public/academy");

if (!existsSync(resolve(academy, "node_modules"))) {
  execFileSync("npm", ["install", "--ignore-scripts", "--no-package-lock"], {
    cwd: academy,
    stdio: "inherit",
  });
}

execFileSync("npm", ["run", "build"], {
  cwd: academy,
  stdio: "inherit",
  env: { ...process.env, VITE_ACADEMY_BASE: "/academy/" },
});

rmSync(destination, { recursive: true, force: true });
mkdirSync(destination, { recursive: true });
cpSync(resolve(academy, "dist"), destination, { recursive: true });
