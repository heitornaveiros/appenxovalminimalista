import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { useMarca, useThemeColors } from "@/lib/theme";
import { cn } from "@/lib/utils";

/** Uma linha da lista: tocar risca o item. O risco é o mesmo em todas as telas. */
export function ItemRow({ nome, detalhe, valor, pronto, onPress, rotulo }: { nome: string; detalhe: string; valor?: string; pronto: boolean; onPress: () => void; rotulo: string }) {
  const c = useThemeColors();
  const m = useMarca();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: pronto }}
      accessibilityLabel={rotulo}
      onPress={onPress}
      className="min-h-[60px] flex-row items-center gap-item py-stack active:opacity-60"
    >
      <View
        style={{ width: 26, height: 26, borderRadius: 13, borderWidth: pronto ? 0 : 1.5, borderColor: c.mutedForeground, backgroundColor: pronto ? m.salvia : "transparent", alignItems: "center", justifyContent: "center" }}
      >
        {pronto ? <SymbolView {...symbolProps("checkmark")} size={15} tintColor={c.background} /> : null}
      </View>
      <View className="flex-1">
        <Text variant="medium" className={cn(pronto && "text-muted-foreground line-through")}>
          {nome}
        </Text>
        <Text variant="caption">{detalhe}</Text>
      </View>
      {valor ? (
        <Text variant="caption" className={cn("text-foreground", pronto && "text-muted-foreground")} style={{ fontVariant: ["tabular-nums"] }}>
          {valor}
        </Text>
      ) : null}
    </Pressable>
  );
}

export function Linha() {
  return <View className="ml-[38px] h-hairline bg-border" />;
}
