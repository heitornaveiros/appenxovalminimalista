import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import type { AntiEstado, Decisao } from "./anti-enxoval";
import { calculateClothes, defaultClimate, effectiveItems, initialItems, shoppingSummary, type Item, type Profile, type Status } from "./enxoval";

// O enxoval guardado neste aparelho. Começa com a lista base e um exemplo de data, que a pessoa ajusta em Mais.
type Estado = { profile: Profile; items: Item[]; inventory: Record<string, number>; anti: AntiEstado; exemplo: boolean };
const CHAVE = "enxoval:v1";
const inicial: Estado = {
  profile: { id: "local", due_date: "2027-07-10", birth_month: 7, birth_year: 2027, laundry_factor: 1, budget: 5000, climate: defaultClimate, consent_at: null, purchased_access: false },
  items: initialItems,
  inventory: {},
  anti: {},
  exemplo: true,
};

type Loja = Estado & {
  setProfile: (patch: Partial<Profile>) => void;
  setInventory: (key: string, quantity: number) => void;
  setStatus: (id: string, status: Status) => void;
  addItem: (name: string, category: string) => void;
  removeItem: (id: string) => () => void;
  setDecisao: (id: number, decisao: Decisao) => void;
};
const Contexto = createContext<Loja | null>(null);

export function EnxovalProvider({ children }: { children: ReactNode }) {
  const [estado, setEstado] = useState<Estado>(inicial);
  const carregado = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem(CHAVE)
      .then((texto) => {
        if (texto) setEstado({ ...inicial, ...(JSON.parse(texto) as Partial<Estado>) });
      })
      .catch(() => {})
      .finally(() => {
        carregado.current = true;
      });
  }, []);
  const mudar = useCallback((fn: (e: Estado) => Estado) => {
    setEstado((atual) => {
      const novo = fn(atual);
      if (carregado.current) AsyncStorage.setItem(CHAVE, JSON.stringify(novo)).catch(() => {});
      return novo;
    });
  }, []);
  const loja = useMemo<Loja>(
    () => ({
      ...estado,
      setProfile: (patch) => mudar((e) => ({ ...e, exemplo: false, profile: { ...e.profile, ...patch } })),
      setInventory: (key, quantity) => mudar((e) => ({ ...e, inventory: { ...e.inventory, [key]: quantity } })),
      setStatus: (id, status) => mudar((e) => ({ ...e, items: e.items.map((i) => (i.id === id ? { ...i, status } : i)) })),
      addItem: (name, category) =>
        mudar((e) => ({
          ...e,
          items: [...e.items, { id: `custom-${Date.now().toString(36)}`, category, name, quantity: 1, priority: "Opcional", phase: 1, price: 0, note: "", status: "Pendente", clothing_phase: null, custom: true }],
        })),
      removeItem: (id) => {
        let removido: { item: Item; index: number } | null = null;
        mudar((e) => {
          const index = e.items.findIndex((i) => i.id === id);
          const item = e.items[index];
          if (!item) return e;
          removido = { item, index };
          return { ...e, items: e.items.filter((i) => i.id !== id) };
        });
        return () =>
          mudar((e) => {
            if (!removido || e.items.some((i) => i.id === id)) return e;
            const items = [...e.items];
            items.splice(removido.index, 0, removido.item);
            return { ...e, items };
          });
      },
      setDecisao: (id, decisao) => mudar((e) => ({ ...e, anti: { ...e.anti, [id]: { decisao, preco: e.anti[id]?.preco ?? null } } })),
    }),
    [estado, mudar],
  );
  return <Contexto.Provider value={loja}>{children}</Contexto.Provider>;
}

export function useEnxoval() {
  const loja = useContext(Contexto);
  if (!loja) throw new Error("EnxovalProvider ausente");
  const { profile, items } = loja;
  const clothes = useMemo(() => calculateClothes(profile.birth_month, profile.laundry_factor, profile.climate), [profile.birth_month, profile.laundry_factor, profile.climate]);
  const lista = useMemo(() => effectiveItems(items, clothes), [items, clothes]);
  const resumo = useMemo(() => shoppingSummary(lista, profile.budget), [lista, profile.budget]);
  return { ...loja, clothes, lista, resumo };
}
