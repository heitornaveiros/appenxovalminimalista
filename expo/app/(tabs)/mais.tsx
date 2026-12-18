import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";

import { DateField } from "@/components/native";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { laundry, money } from "@/lib/enxoval";
import { useEnxoval } from "@/lib/store";
import { symbolProps } from "@/lib/symbols";
import { useTelaPadding } from "@/lib/tela";
import { useThemeColors } from "@/lib/theme";

const dois = (n: number) => String(n).padStart(2, "0");

export default function Mais() {
  const { profile, setProfile } = useEnxoval();
  const padding = useTelaPadding();
  const c = useThemeColors();
  const [orcamento, setOrcamento] = useState(String(profile.budget));
  const data = new Date(`${profile.due_date ?? `${profile.birth_year}-${dois(profile.birth_month)}-15`}T12:00:00`);
  function mudarData(d: Date) {
    setProfile({ due_date: `${d.getFullYear()}-${dois(d.getMonth() + 1)}-${dois(d.getDate())}`, birth_month: d.getMonth() + 1, birth_year: d.getFullYear() });
  }
  function mudarOrcamento(texto: string) {
    setOrcamento(texto);
    const valor = Number(texto.replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, ""));
    if (Number.isFinite(valor) && valor >= 0) setProfile({ budget: Math.round(valor) });
  }
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" keyboardShouldPersistTaps="handled" contentContainerStyle={padding}>
        <Text variant="display" accessibilityRole="header">
          Meu perfil
        </Text>
        <Text variant="caption" className="mt-inline">
          Usamos estes dados só para calcular o seu enxoval.
        </Text>

        <View className="mt-group">
          <DateField label="Data prevista do parto" value={data} onChange={mudarData} />
        </View>

        <Text variant="subtitle" accessibilityRole="header" className="mb-stack mt-group">
          Frequência de lavagem
        </Text>
        {laundry.map((l, n) => {
          const ativo = l.factor === profile.laundry_factor;
          return (
            <View key={l.label}>
              {n > 0 ? <View className="h-hairline bg-border" /> : null}
              <Pressable accessibilityRole="radio" accessibilityState={{ selected: ativo }} onPress={() => setProfile({ laundry_factor: l.factor })} className="min-h-[52px] flex-row items-center gap-item active:opacity-60">
                <Text variant={ativo ? "strong" : "default"} className="flex-1">
                  {l.label}
                </Text>
                {ativo ? <SymbolView {...symbolProps("checkmark")} size={18} tintColor={c.primary} /> : null}
              </Pressable>
            </View>
          );
        })}

        <Text variant="subtitle" accessibilityRole="header" className="mb-stack mt-group">
          Orçamento
        </Text>
        <Input accessibilityLabel="Orçamento em reais" keyboardType="number-pad" value={orcamento} onChangeText={mudarOrcamento} />
        <Text variant="caption" className="mt-stack">
          {money(profile.budget)} para o enxoval todo.
        </Text>

        <Text variant="subtitle" accessibilityRole="header" className="mb-stack mt-group">
          Seus dados
        </Text>
        <Text variant="caption">O que você marca aqui fica guardado neste aparelho.</Text>
        <Text variant="caption" className="mt-group">
          Conteúdo informativo. Não substitui o pediatra e o obstetra.
        </Text>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
