// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface GetBibliotecaOutput {
  guia: string | null;
  complementos: {
    id: string;
    codigo: string;
    titulo: string;
    descricao: string;
    liberado: boolean;
    url: string | null;
  }[];
}
/** Guia e complementos com link temporário, só para quem tem acesso. */
export function getBiblioteca(): Promise<GetBibliotecaOutput> {
  return api.get<GetBibliotecaOutput>(`/api/public/biblioteca`);
}

export interface GetEnxovalOutput {
  profile: {
    dueDate: string | null;
    birthMonth: number;
    birthYear: number;
    laundryFactor: number;
    budget: number;
    climate: ("Quente" | "Frio" | "__unknown__")[];
    consentAt: string | null;
  };
  items: {
    id: string;
    category: string;
    name: string;
    quantity: number;
    priority: "Essencial" | "Opcional" | "__unknown__";
    phase: number;
    price: number;
    note: string;
    status: "Pendente" | "Comprado" | "Ganho em Chá de Bebê" | "__unknown__";
    clothingPhase: number | null;
    custom: boolean;
  }[];
  inventory: {
    key: string;
    quantity: number;
  }[];
  anti: {
    item: number;
    decisao: "evitar" | "tenho" | "decidindo" | "__unknown__";
    preco: number | null;
  }[];
  locked: boolean;
  motivoBloqueio: ("sem_compra" | "expirado" | "reembolsado" | "bloqueado" | "__unknown__") | null;
  acessoExpiraEm: string | null;
}
/** Perfil, lista de compras, roupas que já tem e decisões do Anti-Enxoval de quem entrou. */
export function getEnxoval(): Promise<GetEnxovalOutput> {
  return api.get<GetEnxovalOutput>(`/api/public/enxoval`).then((data) => _knownEnums(data, {"props":{"profile":{"props":{"climate":{"items":{"enum":["Quente","Frio"]}}}},"items":{"items":{"props":{"priority":{"enum":["Essencial","Opcional"]},"status":{"enum":["Pendente","Comprado","Ganho em Chá de Bebê"]}}}},"anti":{"items":{"props":{"decisao":{"enum":["evitar","tenho","decidindo"]}}}},"motivoBloqueio":{"anyOf":{"string":{"enum":["sem_compra","expirado","reembolsado","bloqueado"]}}}}}) as GetEnxovalOutput);
}

export interface ListAudiosOutput {
  audios: {
    id: string;
    titulo: string;
    ouvirQuando: string;
    duracao: string;
    url: string | null;
    ouvido: boolean;
  }[];
}
/** Áudios com link temporário, só para quem tem acesso. */
export function listAudios(): Promise<ListAudiosOutput> {
  return api.get<ListAudiosOutput>(`/api/public/audios`);
}

export interface SaveAntiInput {
  item: number;
  decisao: "evitar" | "tenho" | "decidindo";
  preco: number | null;
}
export interface SaveAntiOutput {
  ok: true | "__unknown__";
}
/** Decisão e preço de referência de um dos 15 itens do Anti-Enxoval. */
export function saveAnti(input: SaveAntiInput): Promise<SaveAntiOutput> {
  return api.put<SaveAntiOutput>(`/api/public/anti-enxoval`, input).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as SaveAntiOutput);
}

export interface SaveInventoryInput {
  key: string;
  quantity: number;
}
export interface SaveInventoryOutput {
  ok: true | "__unknown__";
}
/** Quantas peças de um tamanho a pessoa já tem. */
export function saveInventory(input: SaveInventoryInput): Promise<SaveInventoryOutput> {
  return api.put<SaveInventoryOutput>(`/api/public/roupas`, input).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as SaveInventoryOutput);
}

export interface SaveItemInput {
  item: {
    id: string;
    category: "Roupas" | "Higiene/Banho" | "Quarto/Sono" | "Amamentação" | "Passeio";
    name: string;
    quantity: number;
    priority: "Essencial" | "Opcional";
    phase: number;
    price: number;
    note: string;
    status: "Pendente" | "Comprado" | "Ganho em Chá de Bebê";
    clothingPhase: number | null;
    custom: boolean;
  };
  deleted?: boolean;
}
export interface SaveItemOutput {
  ok: true | "__unknown__";
}
/** Salva um item da lista de compras; deleted remove um item próprio. */
export function saveItem(input: SaveItemInput): Promise<SaveItemOutput> {
  return api.put<SaveItemOutput>(`/api/public/compras`, input).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as SaveItemOutput);
}

export interface SaveProfileInput {
  dueDate: string | null;
  birthMonth: number;
  birthYear: number;
  laundryFactor: 0.8 | 1 | 1.25;
  budget: number;
  /**
   * @minItems 12
   * @maxItems 12
   */
  climate: ("Quente" | "Frio")[];
  consent: boolean;
}
export interface SaveProfileOutput {
  ok: true | "__unknown__";
}
export function saveProfile(input: SaveProfileInput): Promise<SaveProfileOutput> {
  return api.put<SaveProfileOutput>(`/api/public/perfil`, input).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as SaveProfileOutput);
}

export interface SetOuvidoInput {
  id: string;
  ouvido: boolean;
}
export interface SetOuvidoOutput {
  ok: true | "__unknown__";
}
export function setOuvido(input: SetOuvidoInput): Promise<SetOuvidoOutput> {
  return api.put<SetOuvidoOutput>(`/api/public/audios`, input).then((data) => _knownEnums(data, {"props":{"ok":{"enum":[true]}}}) as SetOuvidoOutput);
}
