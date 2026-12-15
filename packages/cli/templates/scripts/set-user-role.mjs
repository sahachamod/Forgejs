import path from "node:path";
import { pathToFileURL } from "node:url";

const [, , apiSrcDirArg, email, role] = process.argv;

if (!apiSrcDirArg || !email || !role) {
  console.error("Usage: set-user-role.mjs <apiSrcDir> <email> <role>");
  process.exit(1);
}

const apiSrcDir = path.resolve(apiSrcDirArg);
const userModelPath = path.join(apiSrcDir, "app", "Models", "User.ts");
const { findUserByEmail, setUserRole } = await import(pathToFileURL(userModelPath).href);

if (typeof setUserRole !== "function") {
  console.error("This project's User model doesn't export setUserRole() - run `forgejs make:auth <session|jwt>` first.");
  process.exit(1);
}

const user = await findUserByEmail(email);
if (!user) {
  console.error(`No user found with email "${email}"`);
  process.exit(1);
}

await setUserRole(user.id, role);
console.log(`Set ${email} to role "${role}".`);
process.exit(0);
