import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

import { readable } from "./layout";
import { space } from "./theme";

/** Margens de uma tela dentro das abas: o iPhone já afasta o conteúdo da barra de status e da barra de abas. */
export function useTelaPadding() {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    ...readable,
    paddingTop: (Platform.OS === "ios" ? 0 : insets.top) + space.inset,
    paddingBottom: clearance + space.group,
    paddingHorizontal: space.margin,
  };
}
