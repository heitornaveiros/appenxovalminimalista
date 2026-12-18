import { createFileRoute } from "@tanstack/react-router";

import { apiHandlers, apiPut } from "@/lib/api-route";
import { ItemInput, Ok } from "@/lib/api-schemas/enxoval";

export const Route = createFileRoute("/api/public/compras")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "saveItem",
        summary: "Salva um item da lista de compras; deleted remove um item próprio.",
        input: ItemInput,
        output: Ok,
        handler: async ({ input, supabase, userId, request }) => {
          const { callerEmail, regra } = await import("@/lib/phone-api.server");
          const { saveItemFor } = await import("@/lib/workspace.server");
          const email = await callerEmail(supabase, request);
          const { clothingPhase, ...rest } = input.item;
          return regra(() =>
            saveItemFor(supabase, userId, email, { item: { ...rest, clothing_phase: clothingPhase }, deleted: input.deleted }),
          );
        },
      }),
    ),
  },
});
