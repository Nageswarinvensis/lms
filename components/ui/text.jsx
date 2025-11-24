import * as React from "react"
import { cva } from "class-variance-authority"
import { cn } from "@/lib/utils"

const textVariants = cva("", {
  variants: {
    variant: {
      h1: "text-5xl font-bold text-gray-900",
      h2: "text-4xl font-bold text-gray-900",
      h3: "text-2xl font-semibold text-gray-900",
      h4: "text-xl font-semibold text-gray-900",
      h5: "text-lg font-semibold text-gray-900",
      h6: "text-base font-semibold text-gray-900",
      p: "text-base text-gray-700",
      body: "text-base text-gray-700",
      small: "text-sm text-gray-600",
      caption: "text-xs text-gray-500",
    },
  },
  defaultVariants: {
    variant: "body",
  },
})

const Text = React.forwardRef(({ className, variant = "body", as, ...props }, ref) => {
  // Determine the HTML element based on variant if 'as' is not provided
  const getElement = () => {
    if (as) return as
    if (variant.startsWith("h")) return variant
    if (variant === "p" || variant === "body") return "p"
    return "span"
  }

  const Component = getElement()
  
  return (
    <Component
      className={cn(textVariants({ variant }), className)}
      ref={ref}
      {...props}
    />
  )
})
Text.displayName = "Text"

export { Text, textVariants }

