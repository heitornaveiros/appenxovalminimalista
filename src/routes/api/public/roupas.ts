import { createFileRoute } from "@tanstack/react-router";

import { apiHandlers, apiPut } from "@/lib/api-route";
import { Ok, RoupaInput } from "@/lib/api-schemas/enxoval";

export const Route = createFileRoute("/api/public/roupas")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "saveInventory",
        summary: "Quantas peças de um tamanho a pessoa já tem.",
        input: RoupaInput,
        output: Ok,
        handler: async ({ input, supabase, userId, request }) => {
          const { callerEmail, regra } = await import("@/lib/phone-api.server");
          const { saveInventoryFor } = await import("@/lib/workspace.server");
          const email = await callerEmail(supabase, request);
          return regra(() => saveInventoryFor(supabase, userId, email, input));
        },
      }),
    ),
  },
});
