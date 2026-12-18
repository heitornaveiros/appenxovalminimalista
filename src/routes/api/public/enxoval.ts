import { createFileRoute } from "@tanstack/react-router";

import { apiGet, apiHandlers } from "@/lib/api-route";
import { Enxoval } from "@/lib/api-schemas/enxoval";

export const Route = createFileRoute("/api/public/enxoval")({
  server: {
    handlers: apiHandlers(
      apiGet({
        name: "getEnxoval",
        summary: "Perfil, lista de compras, roupas que já tem e decisões do Anti-Enxoval de quem entrou.",
        output: Enxoval,
        handler: async ({ supabase, userId, request }) => {
          const { callerEmail, regra } = await import("@/lib/phone-api.server");
          const { loadWorkspace } = await import("@/lib/workspace.server");
          const { loadAnti } = await import("@/lib/content.server");
          const email = await callerEmail(supabase, request);
          const w = await regra(() => loadWorkspace(supabase, userId, email));
          const anti = w.locked ? {} : await regra(() => loadAnti(supabase, userId, email));
          return {
            profile: {
              dueDate: w.profile.due_date,
              birthMonth: w.profile.birth_month,
              birthYear: w.profile.birth_year,
              laundryFactor: Number(w.profile.laundry_factor),
              budget: Number(w.profile.budget),
              climate: w.profile.climate,
              consentAt: w.profile.consent_at ? new Date(w.profile.consent_at).toISOString() : null,
            },
            items: w.items.map((i) => ({
              id: i.id,
              category: i.category,
              name: i.name,
              quantity: i.quantity,
              priority: i.priority,
              phase: i.phase,
              price: i.price,
              note: i.note,
              status: i.status,
              clothingPhase: i.clothing_phase,
              custom: i.custom,
            })),
            inventory: Object.entries(w.inventory).map(([key, quantity]) => ({ key, quantity })),
            anti: Object.entries(anti).map(([item, e]) => ({ item: Number(item), decisao: e.decisao, preco: e.preco })),
            locked: w.locked,
            motivoBloqueio: w.motivoBloqueio,
            acessoExpiraEm: w.acessoExpiraEm ? new Date(w.acessoExpiraEm).toISOString() : null,
          };
        },
      }),
    ),
  },
});
