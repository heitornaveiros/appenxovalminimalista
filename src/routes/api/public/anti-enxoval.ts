import { createFileRoute } from "@tanstack/react-router";

import { apiHandlers, apiPut } from "@/lib/api-route";
import { AntiInput, Ok } from "@/lib/api-schemas/enxoval";

export const Route = createFileRoute("/api/public/anti-enxoval")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "saveAnti",
        summary: "Decisão e preço de referência de um dos 15 itens do Anti-Enxoval.",
        input: AntiInput,
        output: Ok,
        handler: async ({ input, supabase, userId, request }) => {
          const { callerEmail, regra } = await import("@/lib/phone-api.server");
          const { saveAntiFor } = await import("@/lib/content.server");
          const email = await callerEmail(supabase, request);
          return regra(() => saveAntiFor(supabase, userId, email, input));
        },
      }),
    ),
  },
});
