import { createFileRoute } from "@tanstack/react-router";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { Biblioteca } from "@/lib/api-schemas/enxoval";

export const Route = createFileRoute("/api/public/biblioteca")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getBiblioteca",
        summary: "Guia e complementos com link temporário, só para quem tem acesso.",
        output: Biblioteca,
        handler: async ({ supabase, request }) => {
          const { callerEmail, regra } = await import("@/lib/phone-api.server");
          const { loadBiblioteca } = await import("@/lib/content.server");
          const email = await callerEmail(supabase, request);
          const b = await regra(() => loadBiblioteca(supabase, email));
          return {
            guia: b.guia,
            complementos: b.complementos.map((c) => ({
              id: c.id,
              codigo: c.codigo,
              titulo: c.titulo,
              descricao: c.descricao,
              liberado: c.liberado,
              url: c.url,
            })),
          };
        },
      }),
    ),
  },
});
