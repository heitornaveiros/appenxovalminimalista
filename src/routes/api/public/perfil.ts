import { createFileRoute } from "@tanstack/react-router";

import { apiHandlers, apiPut } from "@/lib/api-route";
import { Ok, PerfilInput } from "@/lib/api-schemas/enxoval";

export const Route = createFileRoute("/api/public/perfil")({
  server: {
    handlers: apiHandlers(
      apiPut({
        name: "saveProfile",
        input: PerfilInput,
        output: Ok,
        handler: async ({ input, supabase, userId }) => {
          const { regra } = await import("@/lib/phone-api.server");
          const { saveProfileFor } = await import("@/lib/workspace.server");
          return regra(() =>
            saveProfileFor(supabase, userId, {
              due_date: input.dueDate,
              birth_month: input.birthMonth,
              birth_year: input.birthYear,
              laundry_factor: input.laundryFactor,
              budget: input.budget,
              climate: input.climate,
              consent: input.consent,
            }),
          );
        },
      }),
    ),
  },
});
