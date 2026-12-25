// Loads .env for local runs. Hosted deployments set real environment variables.
import { existsSync } from "node:fs";
import { fileURLToPath } from "node:url";

const file = fileURLToPath(new URL("../.env", import.meta.url));
if (!process.env.KISSA_SKIP_DOTENV && existsSync(file)) process.loadEnvFile(file);
