import { useState } from "react";
import { ScrollView, View } from "react-native";

import { SegmentedControl, Stepper } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { months, pieces } from "@/lib/enxoval";
import { useEnxoval } from "@/lib/store";
import { useTelaPadding } from "@/lib/tela";

export default function Roupas() {
  const { clothes, inventory, setInventory } = useEnxoval();
  const padding = useTelaPadding();
  const [tamanho, setTamanho] = useState("RN");
  const s = clothes.find((c) => c.name === tamanho) ?? clothes[0];
  if (!s) return null;
  const tenho = pieces.reduce((a, _p, i) => a + (inventory[`${s.name}-${i}`] ?? 0), 0);
  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={padding}>
      <Text variant="display" accessibilityRole="header">
        Só o que vai servir
      </Text>
      <Text variant="caption" className="mb-inset mt-inline">
        Quantidades pela estação em que o bebê vai usar cada tamanho.
      </Text>
      <SegmentedControl options={clothes.map((c) => ({ label: c.name, value: c.name }))} value={s.name} onChange={setTamanho} />

      <View className="mt-group flex-row items-baseline gap-stack">
        <Text variant="display" style={{ fontVariant: ["tabular-nums"] }}>
          {s.total}
        </Text>
        <Text variant="medium">peças no tamanho {s.name}</Text>
      </View>
      <Text variant="caption" className="mt-inline">
        {s.age} · {months[s.month - 1]}, {s.season.toLowerCase()} · clima {s.climate.toLowerCase()} · você já tem {tenho}
      </Text>

      <Text variant="subtitle" accessibilityRole="header" className="mb-stack mt-group">
        O que já tenho
      </Text>
      {pieces.map((p, i) => {
        const key = `${s.name}-${i}`;
        return (
          <View key={key} className="py-stack">
            <Stepper label={p.name} detail={`Sugerido: ${s.quantities[i] ?? 0}`} value={inventory[key] ?? 0} max={99} onChange={(v) => setInventory(key, v)} />
          </View>
        );
      })}
    </ScrollView>
  );
}
