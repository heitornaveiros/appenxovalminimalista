import { createFileRoute } from "@tanstack/react-router";

import { apiGet, apiHandlers, apiPut } from "@/lib/api-route";
import { Audios, Ok, OuvidoInput } from "@/lib/api-schemas/enxoval";

export const Route = createFileRoute("/api/public/audios")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "listAudios",
        summary: "Áudios com link temporário, só para quem tem acesso.",
        output: Audios,
        handler: async ({ supabase, userId, request }) => {
          const { callerEmail, regra } = await import("@/lib/phone-api.server");
          const { loadAudios } = await import("@/lib/content.server");
          const email = await callerEmail(supabase, request);
          const audios = await regra(() => loadAudios(supabase, userId, email));
          return {
            audios: audios.map((a) => ({
              id: a.id,
              titulo: a.titulo,
              ouvirQuando: a.ouvir_quando,
              duracao: a.duracao,
              url: a.url,
              ouvido: a.ouvido,
            })),
          };
        },
      }),
      apiPut({
        name: "setOuvido",
        input: OuvidoInput,
        output: Ok,
        handler: async ({ input, supabase, userId, request }) => {
          const { callerEmail, regra } = await import("@/lib/phone-api.server");
          const { setOuvidoFor } = await import("@/lib/content.server");
          const email = await callerEmail(supabase, request);
          return regra(() => setOuvidoFor(supabase, userId, email, input));
        },
      }),
    ),
  },
});
