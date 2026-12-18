import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#fbf9f5",
    foreground: "#2c2a29",
    card: "#ffffff",
    cardForeground: "#2c2a29",
    primary: "#b0603f",
    primaryForeground: "#ffffff",
    secondary: "#eef3f0",
    secondaryForeground: "#2c2a29",
    muted: "#efece7",
    mutedForeground: "#6b6661",
    destructive: "#b3261e",
    destructiveForeground: "#ffffff",
    border: "#e8e4dd",
    input: "#efece7",
  },
  dark: {
    background: "#1f1c1a",
    foreground: "#f3eee8",
    card: "#2a2623",
    cardForeground: "#f3eee8",
    primary: "#e09a7b",
    primaryForeground: "#2b1810",
    secondary: "#2c3632",
    secondaryForeground: "#f3eee8",
    muted: "#332e2a",
    mutedForeground: "#b5ada4",
    destructive: "#f2877e",
    destructiveForeground: "#2b0f0c",
    border: "#3d3732",
    input: "#332e2a",
  },
} as const;

// Ideia do app: uma lista que encolhe; cada risco é um alívio. Verbo do movimento: riscar.
// Cores da marca fora dos papéis do tema: sálvia marca o que já está pronto, terracota suave o que está selecionado.
export const marca = {
  light: { salvia: "#5f8271", salviaSuave: "#eef3f0", terracotaSuave: "#f4e1d8" },
  dark: { salvia: "#9dbbae", salviaSuave: "#2c3632", terracotaSuave: "#4a3026" },
} as const;

// Uma família por peso: no Android o peso não é sintetizado sobre uma fonte carregada.
export const fontes = {
  titulo: "Lora_600SemiBold",
  tituloForte: "Lora_700Bold",
  corpo: "PlusJakartaSans_400Regular",
  corpoMedio: "PlusJakartaSans_500Medium",
  corpoForte: "PlusJakartaSans_600SemiBold",
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

export function useMarca(): (typeof marca)[ColorScheme] {
  return marca[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};
