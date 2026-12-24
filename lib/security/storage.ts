import { randomUUID } from "node:crypto";
import { mkdirSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

let selected: string | undefined;

function writable(directory: string) {
  try {
    mkdirSync(directory, { recursive: true, mode: 0o700 });
    const probe = join(directory, `.write-check-${process.pid}-${randomUUID()}`);
    writeFileSync(probe, "ok", { flag: "wx", mode: 0o600 });
    unlinkSync(probe);
    return true;
  } catch {
    return false;
  }
}

export function dataDirectory() {
  if (selected) return selected;
  const candidates = [
    process.env.DATA_DIR ? resolve(process.env.DATA_DIR) : "",
    resolve(process.cwd(), "data"),
    join(tmpdir(), "solkrypt-v4-data"),
  ].filter(Boolean);
  for (const candidate of [...new Set(candidates)]) {
    if (writable(candidate)) {
      selected = candidate;
      return selected;
    }
  }
  throw new Error("Não foi possível encontrar diretório gravável; configure DATA_DIR para uma pasta persistente.");
}
