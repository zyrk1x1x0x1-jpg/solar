import { cookies } from "next/headers";
import { check, issue } from "./token";
import { exists } from "./users";
export const COOKIE = "sid";
export const cookieOptions = (maxAge: number) => ({ httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "strict" as const, path: "/", maxAge });
export const createToken = (uid: string) => issue("sess", uid, 8 * 3600);
export async function getSession() {
  const id = check("sess", (await cookies()).get(COOKIE)?.value);
  return id && exists(id) ? { id } : null; // conta excluída derruba a sessão
}
