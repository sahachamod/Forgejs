import fs from "fs-extra";
import path from "node:path";
import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from "node:crypto";
import prompts from "prompts";
import { Command } from "commander";
import { log } from "../utils/logger.js";
import { findProjectRoot, apiDir } from "../utils/project.js";

const ALGORITHM = "aes-256-gcm";
const VAULT_FILE = ".env.vault";

function deriveKey(password: string, salt: Buffer): Buffer {
  return scryptSync(password, salt, 32);
}

function encrypt(plaintext: string, password: string): string {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const key = deriveKey(password, salt);
  const cipher = createCipheriv(ALGORITHM, key, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  const authTag = cipher.getAuthTag();
  return [salt, iv, authTag, encrypted].map((b) => b.toString("base64")).join(":");
}

function decrypt(payload: string, password: string): string {
  const [saltB64, ivB64, authTagB64, encryptedB64] = payload.split(":");
  const salt = Buffer.from(saltB64, "base64");
  const iv = Buffer.from(ivB64, "base64");
  const authTag = Buffer.from(authTagB64, "base64");
  const encrypted = Buffer.from(encryptedB64, "base64");
  const key = deriveKey(password, salt);
  const decipher = createDecipheriv(ALGORITHM, key, iv);
  decipher.setAuthTag(authTag);
  return decipher.update(encrypted) + decipher.final("utf8");
}

export function registerEnvCommands(program: Command) {
  program
    .command("env:encrypt")
    .description("Encrypt .env into .env.vault for safe team sharing via git")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const apiRoot = apiDir(root);
      const envPath = path.join(apiRoot, ".env");

      if (!(await fs.pathExists(envPath))) {
        log.error("No apps/api/.env found. Nothing to encrypt.");
        process.exitCode = 1;
        return;
      }

      const answer = await prompts({
        type: "password",
        name: "password",
        message: "Encryption password (share with your team securely):",
      });

      if (!answer.password || answer.password.length < 8) {
        log.error("Password must be at least 8 characters.");
        process.exitCode = 1;
        return;
      }

      const envContent = await fs.readFile(envPath, "utf8");
      const encrypted = encrypt(envContent, answer.password);
      const vaultPath = path.join(apiRoot, VAULT_FILE);
      await fs.writeFile(vaultPath, encrypted, "utf8");
      log.success(`Encrypted .env -> ${VAULT_FILE}`);
      console.log(`\n  Commit ${VAULT_FILE} to git (it's safe — AES-256-GCM encrypted).`);
      console.log("  Team members decrypt with: forgejs env:decrypt");
    });

  program
    .command("env:decrypt")
    .description("Decrypt .env.vault back into .env")
    .action(async () => {
      const root = findProjectRoot(process.cwd());
      const apiRoot = apiDir(root);
      const vaultPath = path.join(apiRoot, VAULT_FILE);

      if (!(await fs.pathExists(vaultPath))) {
        log.error(`No ${VAULT_FILE} found. Run \`forgejs env:encrypt\` first.`);
        process.exitCode = 1;
        return;
      }

      const answer = await prompts({
        type: "password",
        name: "password",
        message: "Decryption password:",
      });

      if (!answer.password) {
        log.error("No password provided.");
        process.exitCode = 1;
        return;
      }

      try {
        const payload = await fs.readFile(vaultPath, "utf8");
        const decrypted = decrypt(payload.trim(), answer.password);
        const envPath = path.join(apiRoot, ".env");

        if (await fs.pathExists(envPath)) {
          const overwrite = await prompts({
            type: "confirm",
            name: "value",
            message: ".env already exists. Overwrite?",
            initial: false,
          });
          if (!overwrite.value) {
            log.info("Aborted.");
            return;
          }
        }

        await fs.writeFile(envPath, decrypted, "utf8");
        log.success(`Decrypted ${VAULT_FILE} -> .env`);
      } catch {
        log.error("Decryption failed — wrong password or corrupted vault file.");
        process.exitCode = 1;
      }
    });
}
