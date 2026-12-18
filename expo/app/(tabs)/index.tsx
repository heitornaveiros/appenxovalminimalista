import { router } from "expo-router";
import { Pressable, ScrollView, View } from "react-native";

import { ItemRow, Linha } from "@/components/item-row";
import { ProgressRing } from "@/components/native";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { money, pregnancy } from "@/lib/enxoval";
import { tick } from "@/lib/haptics";
import { useEnxoval } from "@/lib/store";
import { useTelaPadding } from "@/lib/tela";
import { useMarca } from "@/lib/theme";

export default function Inicio() {
  const { profile, lista, resumo, exemplo, setStatus } = useEnxoval();
  const padding = useTelaPadding();
  const m = useMarca();
  const toast = useToast();
  const p = profile.due_date ? pregnancy(profile.due_date) : null;
  const proximos = lista.filter((i) => i.priority === "Essencial" && i.status === "Pendente").slice(0, 4);
  const dinheiro = [
    { rotulo: "Já comprado", valor: money(resumo.purchased) },
    { rotulo: "Ganho", valor: money(resumo.gifted) },
    { rotulo: "Saldo previsto", valor: money(resumo.balance) },
  ];
  function riscar(id: string, nome: string) {
    tick();
    setStatus(id, "Comprado");
    toast.show({ message: `${nome}: comprado`, action: { label: "Desfazer", onPress: () => setStatus(id, "Pendente") } });
  }
  return (
    <ScrollView className="flex-1 bg-background" contentInsetAdjustmentBehavior="automatic" contentContainerStyle={padding}>
      <Text variant="caption">{p ? `Semana ${p.week} da gestação` : "Enxoval Minimalista"}</Text>
      <Text variant="display" accessibilityRole="header" className="mt-inline">
        Um passo de cada vez
      </Text>

      <View className="mt-group flex-row items-center gap-margin">
        <ProgressRing progress={resumo.essentialCount ? resumo.ready / resumo.essentialCount : 0} size={132} label={`${resumo.ready}/${resumo.essentialCount}`} caption="essenciais" color={m.salvia} accessibilityLabel={`${resumo.ready} de ${resumo.essentialCount} essenciais prontos`} />
        <View className="flex-1 gap-inline">
          <Text variant="subtitle">{resumo.essentialCount - resumo.ready === 0 ? "Tudo pronto" : `Faltam ${resumo.essentialCount - resumo.ready} essenciais`}</Text>
          {p ? <Text variant="caption">{p.days > 0 ? `${p.days} dias até o prazo ideal para ter tudo em casa.` : "O prazo ideal já chegou. Priorize os essenciais."}</Text> : <Text variant="caption">Informe a data prevista em Mais.</Text>}
        </View>
      </View>

      <View className="mt-group flex-row rounded-card bg-secondary p-inset">
        {dinheiro.map((d) => (
          <View key={d.rotulo} className="flex-1 gap-inline">
            <Text variant="caption">{d.rotulo}</Text>
            <Text variant="strong" style={{ fontVariant: ["tabular-nums"] }}>
              {d.valor}
            </Text>
          </View>
        ))}
      </View>
      <Text variant="caption" className="mt-stack">
        Orçamento de {money(profile.budget)}.{exemplo ? " Data e orçamento de exemplo: ajuste em Mais." : ""}
      </Text>

      <Text variant="subtitle" accessibilityRole="header" className="mb-stack mt-group">
        Próximos essenciais
      </Text>
      {proximos.length === 0 ? (
        <Text variant="caption">Nenhum essencial pendente. Pode respirar.</Text>
      ) : (
        proximos.map((i, n) => (
          <View key={i.id}>
            {n > 0 ? <Linha /> : null}
            <ItemRow nome={i.name} detalhe={`${i.quantity} · ${i.category}`} valor={money(i.price * i.quantity)} pronto={false} rotulo={`Marcar ${i.name} como comprado`} onPress={() => riscar(i.id, i.name)} />
          </View>
        ))
      )}
      <Pressable accessibilityRole="link" onPress={() => router.navigate("/compras")} className="mt-stack min-h-[44px] justify-center active:opacity-60">
        <Text variant="strong" className="text-primary">
          Ver a lista completa
        </Text>
      </Pressable>
      <Text variant="caption" className="mt-group">
        Conteúdo informativo. Não substitui o pediatra e o obstetra.
      </Text>
    </ScrollView>
  );
}
