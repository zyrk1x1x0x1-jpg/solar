// Roda só no navegador. A senha nunca sai dele: o servidor recebe apenas uma chave derivada de acesso.
const enc = new TextEncoder();
const b64 = (b: ArrayBuffer | Uint8Array) => { let s = ""; for (const x of new Uint8Array(b)) s += String.fromCharCode(x); return btoa(s); };
const un64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
export async function derive(user: string, password: string) {
  const base = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", iterations: 600_000, salt: enc.encode(`solkrypt:${user}`) }, base, 512);
  const key = await crypto.subtle.importKey("raw", bits.slice(32), "AES-GCM", false, ["encrypt", "decrypt"]);
  return { auth: b64(bits.slice(0, 32)), key };
}
export async function seal(key: CryptoKey, value: unknown) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return `${b64(iv)}.${b64(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, enc.encode(JSON.stringify(value))))}`;
}
export async function open(key: CryptoKey, data: string) {
  const [iv, ct] = data.split(".");
  return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({ name: "AES-GCM", iv: un64(iv) }, key, un64(ct))));
}
function db<T>(mode: IDBTransactionMode, run: (s: IDBObjectStore) => IDBRequest<T>) {
  return new Promise<T>((ok, no) => {
    const o = indexedDB.open("solkrypt", 1);
    o.onupgradeneeded = () => o.result.createObjectStore("keys");
    o.onerror = () => no(o.error);
    o.onsuccess = () => { const r = run(o.result.transaction("keys", mode).objectStore("keys")); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); };
  });
}
export const saveKey = (uid: string, key: CryptoKey) => db("readwrite", (s) => s.put(key, uid));
export const loadKey = (uid: string) => db<CryptoKey | undefined>("readonly", (s) => s.get(uid));
export const dropKey = (uid: string) => db("readwrite", (s) => s.delete(uid));
