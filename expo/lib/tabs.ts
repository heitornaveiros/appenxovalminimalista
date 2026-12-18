import type { AndroidSymbol, SFSymbol } from "expo-symbols";

// As abas do app, numa lista só: o celular e a visualização rápida leem daqui.
export const tabs: { name: string; title: string; sf: { default: SFSymbol; selected: SFSymbol }; md: AndroidSymbol }[] = [
  { name: "index", title: "Início", sf: { default: "house", selected: "house.fill" }, md: "home" },
  { name: "roupas", title: "Roupas", sf: { default: "tshirt", selected: "tshirt.fill" }, md: "checkroom" },
  { name: "compras", title: "Compras", sf: { default: "bag", selected: "bag.fill" }, md: "shopping_bag" },
  { name: "anti-enxoval", title: "Anti-Enxoval", sf: { default: "leaf", selected: "leaf.fill" }, md: "eco" },
  { name: "mais", title: "Mais", sf: { default: "ellipsis.circle", selected: "ellipsis.circle.fill" }, md: "more_horiz" },
];
export const accent = "#b0603f";
export const accentTint = "#f4e1d8";
