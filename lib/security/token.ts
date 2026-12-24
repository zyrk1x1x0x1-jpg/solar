import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { dataDirectory } from "./storage";
function sessionSecret() {
  const configured = process.env.SESSION_SECRET;
  if (configured && configured.length >= 32) return configured;
  if (configured) console.warn("SESSION_SECRET curto; usando segredo local persistente em vez dele.");
  const file = join(dataDirectory(), "session-secret");
  const read = () => {
    const value = readFileSync(file, "utf8").trim();
    if (value.length < 32) throw new Error("data/session-secret inválido; configure SESSION_SECRET");
    return value;
  };
  try { return read(); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
  }
  const generated = randomBytes(48).toString("base64url");
  try {
    writeFileSync(file, `${generated}\n`, { flag: "wx", mode: 0o600 });
    return generated;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") return read();
    throw error;
  }
}
export function mac(v: string) {
  return createHmac("sha256", sessionSecret()).update(v).digest("base64url");
}
export const safeEqual = (a: string, b: string) => timingSafeEqual(Buffer.from(mac(a)), Buffer.from(mac(b)));
// "kind" impede que um cookie de um tipo valha como outro.
export function issue(kind: string, id: string, seconds: number) {
  const body = `${id}.${Date.now() + seconds * 1000}`;
  return `${body}.${mac(`${kind}.${body}`)}`;
}
export function check(kind: string, token?: string) {
  const [id, exp, sig] = token?.split(".") ?? [];
  return id && exp && sig && safeEqual(sig, mac(`${kind}.${id}.${exp}`)) && Number(exp) > Date.now() ? id : null;
}
