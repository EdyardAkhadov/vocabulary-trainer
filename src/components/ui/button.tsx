import { Button as ButtonPrimitive } from '@base-ui/react/button';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center rounded-lg border border-transparent bg-clip-padding text-sm font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 active:not-aria-[haspopup]:scale-[0.98] disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default:
          'bg-brand text-brand-foreground hover:bg-brand/90 focus-visible:border-brand/60 focus-visible:ring-brand/30',
        brand:
          'bg-brand text-brand-foreground hover:bg-brand/90 focus-visible:border-brand/60 focus-visible:ring-brand/30',
        success:
          'bg-emerald-600 text-white hover:bg-emerald-700 focus-visible:border-emerald-500 focus-visible:ring-emerald-500/30 dark:bg-emerald-600 dark:hover:bg-emerald-500',
        danger:
          'bg-rose-600 text-white hover:bg-rose-700 focus-visible:border-rose-500 focus-visible:ring-rose-500/30 dark:bg-rose-600 dark:hover:bg-rose-500',
        outline:
          'border-brand/20 bg-background text-foreground hover:border-brand/35 hover:bg-brand/[0.07] hover:text-brand aria-expanded:border-brand/35 aria-expanded:bg-brand/10 aria-expanded:text-brand dark:border-brand/25 dark:bg-input/20 dark:hover:bg-brand/10',
        choice:
          'border-brand/20 bg-background text-foreground hover:border-brand/35 hover:bg-brand/[0.06] hover:text-brand aria-pressed:border-brand/45 aria-pressed:bg-brand/10 aria-pressed:text-brand aria-pressed:shadow-[inset_0_0_0_1px_color-mix(in_oklch,var(--brand),transparent_75%)] dark:border-brand/25 dark:bg-input/20 dark:aria-pressed:bg-brand/15',
        segment:
          'border-transparent bg-muted/60 text-muted-foreground hover:bg-brand/5 hover:text-brand aria-pressed:bg-brand/10 aria-pressed:text-brand aria-pressed:font-semibold aria-pressed:shadow-[inset_0_-3px_0_var(--brand)]',
        secondary:
          'bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklch,var(--secondary),var(--foreground)_5%)] aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
        ghost:
          'hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground dark:hover:bg-muted/50',
        destructive:
          'bg-destructive/10 text-destructive hover:bg-destructive/20 focus-visible:border-destructive/40 focus-visible:ring-destructive/20 dark:bg-destructive/20 dark:hover:bg-destructive/30 dark:focus-visible:ring-destructive/40',
        link: 'text-primary underline-offset-4 hover:underline',
      },
      size: {
        default:
          'h-11 gap-1.5 px-3 sm:h-8 sm:px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        xs: "h-9 gap-1 sm:h-6 rounded-[min(var(--radius-md),10px)] px-2 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-10 gap-1 sm:h-7 rounded-[min(var(--radius-md),12px)] px-2.5 text-[0.8rem] in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*='size-'])]:size-3.5",
        lg: 'h-11 gap-1.5 sm:h-9 px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2',
        icon: 'size-11 sm:size-8',
        'icon-xs':
          "size-9 sm:size-6 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-lg [&_svg:not([class*='size-'])]:size-3",
        'icon-sm':
          'size-10 sm:size-7 rounded-[min(var(--radius-md),12px)] in-data-[slot=button-group]:rounded-lg',
        'icon-lg': 'size-11 sm:size-9',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
);

function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
