import { Text as RNText, type TextProps as RNTextProps } from "react-native";

import { cn } from "@/lib/utils";

interface TextProps extends RNTextProps {
  // Cada variante já traz sua fonte; mude tamanho e cor pelo className, nunca a família.
  variant?: "default" | "medium" | "strong" | "title" | "display" | "subtitle" | "caption" | "captionStrong";
}

const variantStyles = {
  default: "font-corpo text-[17px] leading-[24px] text-foreground",
  medium: "font-corpo-medio text-[17px] leading-[24px] text-foreground",
  strong: "font-corpo-forte text-[17px] leading-[24px] text-foreground",
  title: "font-titulo text-[28px] leading-[34px] text-foreground",
  display: "font-titulo-forte text-[34px] leading-[41px] text-foreground",
  subtitle: "font-titulo text-[22px] leading-[28px] text-foreground",
  caption: "font-corpo text-[15px] leading-[21px] text-muted-foreground",
  captionStrong: "font-corpo-forte text-[15px] leading-[21px] text-foreground",
};

export function Text({ variant = "default", className, ...props }: TextProps) {
  return <RNText className={cn(variantStyles[variant], className)} {...props} />;
}
