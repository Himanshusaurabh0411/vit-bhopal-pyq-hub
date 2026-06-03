import * as React from "react";
import { cn } from "@/lib/utils";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ className, ...props }, ref) => {
  return (
    <input
      ref={ref}
      className={cn(
        "h-11 w-full rounded-[8px] border border-white/12 bg-white/[0.06] px-3 text-sm text-white outline-none transition placeholder:text-white/36 focus:border-cyan/70 focus:bg-white/10",
        className
      )}
      {...props}
    />
  );
});

Input.displayName = "Input";
