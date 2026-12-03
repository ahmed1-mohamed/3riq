// Creates backend/.env and frontend/.env.local from the examples if they do not exist yet.
import { copyFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

const rand = () => randomBytes(32).toString("hex");
function make(example, target, replacements = {}) {
  if (existsSync(target)) return console.log(`keep   ${target}`);
  let s = readFileSync(example, "utf8");
  for (const [k, v] of Object.entries(replacements)) s = s.replace(new RegExp(`^${k}=.*$`, "m"), `${k}=${v}`);
  writeFileSync(target, s);
  console.log(`create ${target}`);
}
make("backend/.env.example", "backend/.env", { JWT_SECRET: rand() });
make("frontend/.env.example", "frontend/.env.local", { NEXTAUTH_SECRET: rand() });
