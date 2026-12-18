import { FlatList, View } from "react-native";

import { SegmentedControl } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { antiItems, antiSummary, type Decisao } from "@/lib/anti-enxoval";
import { money } from "@/lib/enxoval";
import { useEnxoval } from "@/lib/store";
import { useTelaPadding } from "@/lib/tela";
import { cn } from "@/lib/utils";

const opcoes: { label: string; value: Decisao }[] = [
  { label: "Vou evitar", value: "evitar" },
  { label: "Já tenho", value: "tenho" },
  { label: "Decidindo", value: "decidindo" },
];

export default function AntiEnxoval() {
  const { anti, setDecisao } = useEnxoval();
  const padding = useTelaPadding();
  const s = antiSummary(anti);
  return (
    <FlatList
      className="flex-1 bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={padding}
      data={antiItems}
      keyExtractor={(i) => String(i.id)}
      ListHeaderComponent={
        <View className="mb-stack">
          <Text variant="display" accessibilityRole="header">
            Os 15 ralos de dinheiro
          </Text>
          <View className="mt-inset flex-row items-baseline gap-stack">
            <Text variant="display" className="text-primary" style={{ fontVariant: ["tabular-nums"] }}>
              {money(s.confirmada)}
            </Text>
            <Text variant="medium">economizados</Text>
          </View>
          <Text variant="caption" className="mt-inline">
            {s.evitados} de {s.total} ralos evitados · até {money(s.potencial)} se riscar todos
          </Text>
        </View>
      }
      ListFooterComponent={
        <Text variant="caption" className="mt-group">
          Os itens de Segurança resumem orientações gerais de sono seguro. Confirme com o pediatra do seu bebê. Os preços são referências aproximadas.
        </Text>
      }
      renderItem={({ item: i }) => {
        const dec = anti[i.id]?.decisao ?? "decidindo";
        const evitado = dec === "evitar";
        return (
          <View className="mt-group">
            <View className="flex-row items-baseline gap-stack">
              <Text variant="strong" className={cn("flex-1", evitado && "text-muted-foreground line-through")}>
                {i.id}. {i.nome}
              </Text>
              <Text variant="caption" style={{ fontVariant: ["tabular-nums"] }}>
                {money(anti[i.id]?.preco ?? i.preco)}
              </Text>
            </View>
            <Text variant="captionStrong" className={i.tipo === "Segurança" ? "text-primary" : "text-muted-foreground"}>
              {i.tipo}
            </Text>
            <Text variant="caption" className="mt-stack text-foreground">
              {i.porque}
            </Text>
            <Text variant="caption" className="mb-item mt-inline">
              No lugar: {i.lugar}
            </Text>
            <SegmentedControl options={opcoes} value={dec} onChange={(v) => setDecisao(i.id, v)} />
          </View>
        );
      }}
    />
  );
}
