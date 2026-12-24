import { MODEL_KEYS, MODELS } from "@/lib/models";

export const dynamic = "force-dynamic";
export async function GET() {
  return Response.json({
    models: MODEL_KEYS.map((alias) => ({ alias, ...MODELS[alias] })),
  }, { headers: { "Cache-Control": "no-store" } });
}
