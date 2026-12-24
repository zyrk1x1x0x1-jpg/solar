import { cookies } from "next/headers";
import { COOKIE, getSession } from "@/lib/security/session";
import { remove, updateName, userName } from "@/lib/security/users";
import { fail, readJson, sameOrigin } from "@/lib/security/guard";
import { z } from "zod";
const nameSchema = z.object({ name: z.string().trim().min(1).max(60) }).strict();
export async function GET() {
  const s = await getSession();
  if (!s) return fail("Sessão expirada.", 401);
  return Response.json({ name: userName(s.id) });
}
export async function PATCH(req: Request) {
  if (!sameOrigin(req)) return fail("Origem não permitida.", 403);
  const s = await getSession();
  if (!s) return fail("Sessão expirada.", 401);
  const parsed = nameSchema.safeParse(await readJson(req, 2048));
  if (!parsed.success) return fail("Informe um nome de exibição com até 60 caracteres.", 400);
  if (!updateName(s.id, parsed.data.name)) return fail("Conta não encontrada.", 404);
  return Response.json({ ok: true, name: parsed.data.name });
}
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return fail("Origem não permitida.", 403);
  const s = await getSession();
  if (!s) return fail("Sessão expirada.", 401);
  remove(s.id);
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
