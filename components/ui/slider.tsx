"use client"

import * as React from "react"

import { cn } from "@/lib/utils"

type SliderProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  value?: number[]
  defaultValue?: number[]
  onValueChange?: (value: number[]) => void
}

const Slider = React.forwardRef<HTMLInputElement, SliderProps>(
  ({ className, value, defaultValue, min = 0, max = 100, step = 1, onValueChange, ...props }, ref) => {
    const currentValue = value ? value[0] : defaultValue ? defaultValue[0] : Number(min)

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const newValue = Number.parseFloat(e.target.value)
      if (onValueChange) {
        onValueChange([newValue])
      }
    }

    return (
      <input
        type="range"
        className={cn(
          "w-full h-2 bg-secondary rounded-lg appearance-none cursor-pointer accent-primary focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none",
          className,
        )}
        ref={ref}
        value={currentValue}
        min={min}
        max={max}
        step={step}
        onChange={handleChange}
        {...props}
      />
    )
  },
)
Slider.displayName = "Slider"

export { Slider }
