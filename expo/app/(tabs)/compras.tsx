import { useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";

import { ItemRow, Linha } from "@/components/item-row";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { categories, money, type Item } from "@/lib/enxoval";
import { tick } from "@/lib/haptics";
import { useEnxoval } from "@/lib/store";
import { useTelaPadding } from "@/lib/tela";
import { cn } from "@/lib/utils";

const TODAS = "Todas";

export default function Compras() {
  const { lista, resumo, setStatus, addItem, removeItem } = useEnxoval();
  const padding = useTelaPadding();
  const toast = useToast();
  const [cat, setCat] = useState(TODAS);
  const [nome, setNome] = useState("");
  const itens = lista.filter((i) => cat === TODAS || i.category === cat);
  function adicionar() {
    const limpo = nome.trim();
    if (!limpo) return;
    addItem(limpo, cat === TODAS ? "Passeio" : cat);
    setNome("");
  }
  function alternar(i: Item) {
    tick();
    setStatus(i.id, i.status === "Pendente" ? "Comprado" : "Pendente");
  }
  function remover(i: Item) {
    const desfazer = removeItem(i.id);
    toast.show({ message: `${i.name} removido`, action: { label: "Desfazer", onPress: desfazer } });
  }
  const cabecalho = (
    <View>
      <Text variant="display" accessibilityRole="header">
        Lista de compras
      </Text>
      <Text variant="caption" className="mt-inline">
        {resumo.ready} de {resumo.essentialCount} essenciais prontos · estimado {money(resumo.total)}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" className="-mx-margin mt-inset" contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}>
        {[TODAS, ...categories].map((c) => (
          <Pressable key={c} accessibilityRole="button" accessibilityState={{ selected: c === cat }} onPress={() => setCat(c)} className={cn("min-h-[44px] justify-center rounded-control px-inset active:opacity-70", c === cat ? "bg-primary" : "bg-muted")}>
            <Text variant="captionStrong" className={c === cat ? "text-primary-foreground" : "text-foreground"}>
              {c}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      <View className="mb-stack mt-inset flex-row gap-stack">
        <Input className="min-w-0 flex-1" style={{ minWidth: 0 }} placeholder="Adicionar item próprio" accessibilityLabel="Adicionar item próprio" value={nome} onChangeText={setNome} onSubmitEditing={adicionar} returnKeyType="done" />
        <Button onPress={adicionar}>Adicionar</Button>
      </View>
    </View>
  );
  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <FlatList
        className="flex-1 bg-background"
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={padding}
        data={itens}
        keyExtractor={(i) => i.id}
        ListHeaderComponent={cabecalho}
        ItemSeparatorComponent={Linha}
        ListEmptyComponent={<Text variant="caption">Nada nesta categoria ainda. Adicione o primeiro item acima.</Text>}
        renderItem={({ item: i }) => (
          <View className="flex-row items-center">
            <View className="flex-1">
              <ItemRow
                nome={i.name}
                detalhe={`${i.quantity} · ${i.priority}${i.status === "Ganho em Chá de Bebê" ? " · ganho no chá" : ""}`}
                valor={money(i.price * i.quantity)}
                pronto={i.status !== "Pendente"}
                rotulo={i.name}
                onPress={() => alternar(i)}
              />
            </View>
            {i.status === "Pendente" ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`Ganhei ${i.name} de presente`} onPress={() => setStatus(i.id, "Ganho em Chá de Bebê")} className="ml-stack min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60">
                <Text variant="captionStrong" className="text-primary">
                  Ganhei
                </Text>
              </Pressable>
            ) : null}
            {i.custom ? (
              <Pressable accessibilityRole="button" accessibilityLabel={`Remover ${i.name}`} onPress={() => remover(i)} className="ml-stack min-h-[44px] min-w-[44px] items-center justify-center active:opacity-60">
                <Text variant="captionStrong" className="text-muted-foreground">
                  Remover
                </Text>
              </Pressable>
            ) : null}
          </View>
        )}
      />
    </KeyboardAvoidingView>
  );
}
