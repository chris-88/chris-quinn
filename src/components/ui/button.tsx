import { cva, type VariantProps } from 'class-variance-authority'
import * as React from 'react'

import { cn } from '@/lib/utils'

/*
 * House buttons: 10px radius, 40px tall (44 large, 32 small), colour and a 1px press for feedback,
 * no shadow, no lift. `field` and `onField` are for use on the green game field.
 */
const buttonVariants = cva(
  [
    'inline-flex items-center justify-center gap-2 whitespace-nowrap select-none',
    'rounded-lg font-sans text-base font-medium',
    'transition-[background-color,border-color,color] duration-150 ease-house',
    'disabled:pointer-events-none disabled:opacity-50',
    'active:translate-y-px',
  ].join(' '),
  {
    variants: {
      variant: {
        primary: 'bg-hue text-on-hue hover:bg-hue-hover',
        outline: 'border border-line-input bg-paper text-ink hover:border-ink-3',
        ghost: 'text-ink-2 hover:bg-surface-2 hover:text-ink',
        field: 'bg-paper text-hue-deep hover:bg-hue-tint',
        onField: 'text-field-ink underline decoration-1 underline-offset-4 hover:decoration-2',
      },
      size: {
        default: 'h-10 px-4',
        lg: 'h-11 px-5',
        sm: 'h-8 px-3 text-sm',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'default',
    },
  },
)

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, type = 'button', ...props }, ref) => (
    <button ref={ref} type={type} className={cn(buttonVariants({ variant, size, className }))} {...props} />
  ),
)
Button.displayName = 'Button'
