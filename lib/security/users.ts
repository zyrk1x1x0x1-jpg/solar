import { mac } from "./token";
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "node:crypto";
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { dataDirectory } from "./storage";
// Arquivo local com operações síncronas: use uma instância e mantenha DATA_DIR persistente.
type Users = Record<string, { salt: string; hash: string; name: string }>;
const filePath = () => join(dataDirectory(), "users.json");
function load(): Users {
  try { return JSON.parse(readFileSync(filePath(), "utf8")); }
  catch (e) { if ((e as NodeJS.ErrnoException).code === "ENOENT") return {}; throw e; }
}
const hash = (v: string, salt: string) => scryptSync(v, salt, 32).toString("hex");
// O identificador não é gravado: guardamos só um HMAC dele.
export const userId = (identity: string) => mac(`user.${identity}`);
export const exists = (id: string) => !!load()[id];
export const userName = (id: string) => load()[id]?.name ?? "";
function store(users: Users) {
  const file = filePath();
  const directory = dataDirectory();
  mkdirSync(directory, { recursive: true, mode: 0o700 });
  const temporary = `${file}.${process.pid}.${randomUUID()}.tmp`;
  writeFileSync(temporary, JSON.stringify(users), { mode: 0o600 });
  renameSync(temporary, file);
}
export function remove(id: string) { const users = load(); delete users[id]; store(users); }
export function updateName(id: string, name: string) {
  const users = load();
  const user = users[id];
  if (!user) return false;
  user.name = name;
  store(users);
  return true;
}
export function register(identity: string, auth: string, name: string) {
  const users = load();
  if (users[userId(identity)]) return false;
  const salt = randomBytes(16).toString("hex");
  users[userId(identity)] = { salt, hash: hash(auth, salt), name };
  store(users);
  return true;
}
export function verify(identity: string, auth: string) {
  const u = load()[userId(identity)];
  const got = hash(auth, u?.salt ?? "x"); // mesmo custo se o usuário não existir
  return !!u && timingSafeEqual(Buffer.from(got), Buffer.from(u.hash));
}
