// Formatos que o app de celular envia e recebe. Sem imports de servidor: o gerador do cliente lê este arquivo.
import { z } from "zod/v4";

export const Clima = z.enum(["Quente", "Frio"]);
export const Prioridade = z.enum(["Essencial", "Opcional"]);
export const StatusItem = z.enum(["Pendente", "Comprado", "Ganho em Chá de Bebê"]);
export const Decisao = z.enum(["evitar", "tenho", "decidindo"]);
export const Ok = z.object({ ok: z.literal(true) });

export const Perfil = z.object({
  dueDate: z.string().nullable(),
  birthMonth: z.number().int(),
  birthYear: z.number().int(),
  laundryFactor: z.number(),
  budget: z.number(),
  climate: z.array(Clima),
  consentAt: z.iso.datetime({ offset: true }).nullable(),
});

export const Item = z.object({
  id: z.string(),
  category: z.string(),
  name: z.string(),
  quantity: z.number(),
  priority: Prioridade,
  phase: z.number(),
  price: z.number(),
  note: z.string(),
  status: StatusItem,
  clothingPhase: z.number().nullable(),
  custom: z.boolean(),
});

export const Enxoval = z.object({
  profile: Perfil,
  items: z.array(Item),
  inventory: z.array(z.object({ key: z.string(), quantity: z.number() })),
  anti: z.array(z.object({ item: z.number().int(), decisao: Decisao, preco: z.number().nullable() })),
  locked: z.boolean(),
  motivoBloqueio: z.enum(["sem_compra", "expirado", "reembolsado", "bloqueado"]).nullable(),
  acessoExpiraEm: z.iso.datetime({ offset: true }).nullable(),
});

export const PerfilInput = z.object({
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),
  birthMonth: z.number().int().min(1).max(12),
  birthYear: z.number().int().min(2020).max(2100),
  laundryFactor: z.union([z.literal(0.8), z.literal(1), z.literal(1.25)]),
  budget: z.number().min(0).max(10000000),
  climate: z.array(Clima).length(12),
  consent: z.boolean(),
});

export const RoupaInput = z.object({
  key: z.string().regex(/^(RN|P|M|G)-[0-5]$/),
  quantity: z.number().int().min(0).max(100000),
});

export const ItemInput = z.object({
  item: z.object({
    id: z.string().min(1).max(80),
    category: z.enum(["Roupas", "Higiene/Banho", "Quarto/Sono", "Amamentação", "Passeio"]),
    name: z.string().trim().min(1).max(180),
    quantity: z.number().int().min(0).max(100000),
    priority: Prioridade,
    phase: z.number().int().min(1).max(2),
    price: z.number().min(0).max(10000000),
    note: z.string().max(2000),
    status: StatusItem,
    clothingPhase: z.number().int().min(1).max(2).nullable(),
    custom: z.boolean(),
  }),
  deleted: z.boolean().default(false),
});

export const AntiInput = z.object({
  item: z.number().int().min(1).max(15),
  decisao: Decisao,
  preco: z.number().min(0).max(1000000).nullable(),
});

export const Audios = z.object({
  audios: z.array(
    z.object({
      id: z.uuid(),
      titulo: z.string(),
      ouvirQuando: z.string(),
      duracao: z.string(),
      url: z.string().nullable(),
      ouvido: z.boolean(),
    }),
  ),
});
export const OuvidoInput = z.object({ id: z.uuid(), ouvido: z.boolean() });

export const Biblioteca = z.object({
  guia: z.string().nullable(),
  complementos: z.array(
    z.object({
      id: z.string(),
      codigo: z.string(),
      titulo: z.string(),
      descricao: z.string(),
      liberado: z.boolean(),
      url: z.string().nullable(),
    }),
  ),
});
