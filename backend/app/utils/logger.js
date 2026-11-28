import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOGS_DIR = path.resolve(__dirname, "../../logs");

function ensureLogsDir() {
  if (!fs.existsSync(LOGS_DIR)) {
    fs.mkdirSync(LOGS_DIR, { recursive: true });
  }
}

function appendLog(filename, entry) {
  try {
    ensureLogsDir();
    const line = JSON.stringify(entry) + "\n";
    fs.appendFileSync(path.join(LOGS_DIR, filename), line, "utf8");
  } catch (err) {
    console.error("Không thể ghi file log:", err.message);
  }
}

function createEntry(level, message, meta = {}) {
  return {
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta,
  };
}

const logger = {
  getLogsDir() {
    ensureLogsDir();
    return LOGS_DIR;
  },

  info(message, meta = {}) {
    const entry = createEntry("INFO", message, meta);
    appendLog("app.log", entry);
    if (process.env.NODE_ENV !== "test") {
      console.log(`[INFO] ${entry.timestamp} - ${message}`);
    }
    return entry;
  },

  warn(message, meta = {}) {
    const entry = createEntry("WARN", message, meta);
    appendLog("app.log", entry);
    console.warn(`[WARN] ${entry.timestamp} - ${message}`);
    return entry;
  },

  error(message, meta = {}) {
    const entry = createEntry("ERROR", message, meta);
    appendLog("app.log", entry);
    appendLog("error.log", entry);
    console.error(`[ERROR] ${entry.timestamp} - ${message}`);
    return entry;
  },

  audit(action, actor = null, details = {}) {
    const entry = createEntry("AUDIT", action, {
      actor: actor
        ? {
            id: actor.id || null,
            role: actor.role || actor.Chucvu || "unknown",
            code: actor.MSNV || actor.maDocGia || null,
          }
        : { role: "system" },
      details,
    });
    appendLog("app.log", entry);
    appendLog("audit.log", entry);
    return entry;
  },
};

export default logger;
