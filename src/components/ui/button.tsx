import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

// Ninho Sereno v1.0 (design-system/componentes.md). Mínimo 44px, padrão 48px, raio 12px.
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-[12px] font-semibold text-[15px] cursor-pointer transition-colors focus-visible:outline-none focus-visible:shadow-focus disabled:pointer-events-none disabled:bg-sand disabled:text-[#8A847D] disabled:border-transparent disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-[18px] [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        purchase: "bg-primary text-primary-foreground hover:bg-primary-hover shadow-sm",
        navigation: "bg-card text-foreground border-[1.5px] border-input hover:border-foreground",
        outline: "bg-card text-foreground border-[1.5px] border-input hover:border-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-[#E2EBE6]",
        ghost: "text-foreground hover:bg-sand",
        link: "text-terracotta-deep underline underline-offset-4 px-1",
        destructive: "bg-card text-destructive border-[1.5px] border-destructive hover:bg-[#FBEDEA]",
      },
      size: {
        sm: "h-11 px-4 text-sm",
        default: "h-12 px-[22px]",
        lg: "h-14 px-7 text-base",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />
    );
  },
);
Button.displayName = "Button";

export { Button, buttonVariants };
