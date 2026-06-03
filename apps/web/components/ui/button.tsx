import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-[8px] text-sm font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-white text-ink shadow-card hover:bg-white/88",
        vibe: "bg-gradient-to-r from-violet via-magenta to-cyan text-white shadow-glow hover:brightness-110",
        glass: "border border-white/14 bg-white/[0.06] text-white hover:border-white/22 hover:bg-white/10",
        ghost: "text-slate hover:bg-white/8 hover:text-white",
        danger: "border border-magenta/40 bg-magenta/12 text-magenta hover:bg-magenta/18"
      },
      size: {
        sm: "h-9 px-3",
        md: "h-11 px-4",
        lg: "h-12 px-5",
        icon: "h-11 w-11 p-0"
      }
    },
    defaultVariants: {
      variant: "glass",
      size: "md"
    }
  }
);

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(({ className, variant, size, ...props }, ref) => {
  return <button className={cn(buttonVariants({ variant, size, className }))} ref={ref} {...props} />;
});

Button.displayName = "Button";
