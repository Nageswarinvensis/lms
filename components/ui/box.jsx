import * as React from "react"
import { cn } from "@/lib/utils"

const Box = React.forwardRef(({ className, as = "div", ...props }, ref) => {
  const Component = as
  return (
    <Component
      className={cn(className)}
      ref={ref}
      {...props}
    />
  )
})
Box.displayName = "Box"

export { Box }

