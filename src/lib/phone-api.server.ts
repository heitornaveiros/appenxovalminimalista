// Apoio às rotas que o app de celular chama em /api/public.
import { apiError } from "./api-route";
import { RegraError, type Db } from "./workspace.server";

/** E-mail verificado de quem chamou, lido do token da conta; nunca de dados enviados pelo aparelho. */
export async function callerEmail(supabase: Db, request: Request): Promise<string | null> {
  const token = request.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
  if (!token) return null;
  const { data, error } = await supabase.auth.getClaims(token);
  if (error || !data?.claims) return null;
  const email = data.claims["email"];
  return typeof email === "string" ? email : null;
}

/** Converte as falhas esperadas das regras do app na resposta que o celular entende. */
export async function regra<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof RegraError) throw apiError(error.status, error.message);
    if (error instanceof Error && error.message === "Acesso não liberado.") throw apiError(403, error.message);
    throw error;
  }
}
