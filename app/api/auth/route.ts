import { cookies } from "next/headers";
import { z } from "zod";
import { COOKIE, cookieOptions, createToken } from "@/lib/security/session";
import { register, userId, verify } from "@/lib/security/users";
import { allow, clientIp, fail, readJson, sameOrigin } from "@/lib/security/guard";
const schema = z.strictObject({
  mode: z.enum(["login", "register"]), email: z.string().regex(/^[a-z0-9][a-z0-9_.@+-]{2,79}$/),
  name: z.string().regex(/^[A-Za-z0-9_.-]{3,32}$/).optional(), auth: z.string().length(44), accept: z.boolean().optional(),
});
export async function POST(req: Request) {
  try {
    if (!sameOrigin(req)) return fail("Origem não permitida.", 403);
    if (!allow(`auth:${clientIp(req)}`, 10, 15 * 60_000)) return fail("Muitas tentativas. Aguarde 15 minutos.", 429);
    const body = schema.safeParse(await readJson(req, 1000));
    if (!body.success) return fail("Use um identificador de 3 a 80 caracteres e, no cadastro, um nome de exibição válido.", 400);
    const { mode, email, name, auth, accept } = body.data;
    if (!allow(`mail:${userId(email)}`, 5, 15 * 60_000)) return fail("Muitas tentativas. Aguarde 15 minutos.", 429);
    if (mode === "register") {
      if (!name || !accept) return fail("Informe um nome de exibição e aceite os termos.", 400);
      if (!allow("signup", 30, 86400_000)) return fail("Cadastros esgotados por hoje.", 429);
      if (!register(email, auth, name)) return fail("Esse identificador já está cadastrado.", 400);
    } else if (!verify(email, auth)) return fail("Usuário ou senha incorretos.", 401);
    (await cookies()).set(COOKIE, createToken(userId(email)), cookieOptions(8 * 3600));
    return Response.json({ uid: userId(email) });
  } catch (error) {
    console.error("Falha na rota de autenticação:", error);
    return fail("Falha interna ao autenticar. Verifique se o servidor permite gravação em DATA_DIR, data/ ou /tmp.", 500);
  }
}
export async function DELETE(req: Request) {
  if (!sameOrigin(req)) return fail("Origem não permitida.", 403);
  (await cookies()).delete(COOKIE);
  return Response.json({ ok: true });
}
