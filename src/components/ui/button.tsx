import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-all duration-300 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 shrink-0 [&_svg]:shrink-0 outline-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive font-medium tracking-wide",
  {
    variants: {
      variant: {
        default:
          "bg-slate-900 text-white elegant-shadow hover:bg-slate-800 hover:shadow-xl active:scale-95",
        destructive:
          "bg-red-600 text-white elegant-shadow hover:bg-red-700 hover:shadow-xl focus-visible:ring-red-500/20 dark:focus-visible:ring-red-500/40 active:scale-95",
        outline:
          "border border-slate-300 bg-white elegant-shadow hover:bg-slate-50 hover:border-slate-400 text-slate-700 hover:text-slate-900 active:scale-95",
        secondary:
          "bg-slate-100 text-slate-700 elegant-shadow hover:bg-slate-200 active:scale-95",
        ghost:
          "text-slate-700 hover:bg-slate-100 hover:text-slate-900 rounded-xl",
        link: "text-slate-700 underline-offset-4 hover:underline hover:text-slate-900",
      },
      size: {
        default: "h-11 px-6 py-3 has-[>svg]:px-4",
        sm: "h-9 rounded-lg gap-1.5 px-4 has-[>svg]:px-3 text-sm",
        lg: "h-12 rounded-xl px-8 has-[>svg]:px-6 text-base",
        icon: "size-11 rounded-xl",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot : "button"

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
