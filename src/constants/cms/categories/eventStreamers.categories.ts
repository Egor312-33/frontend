import type { Category } from './categories'

export const CATEGORY_TONE_STYLES: Record<Category['tone'], { chip: string; dot: string; glow: string }> = {
	primary: {
		chip: 'border-primary/30 bg-primary/10 text-primary',
		dot: 'from-primary to-primary/40',
		glow: 'from-primary/15 to-primary/5'
	},
	accent: {
		chip: 'border-accent/30 bg-accent/10 text-accent',
		dot: 'from-accent to-accent/40',
		glow: 'from-accent/15 to-accent/5'
	},
	destructive: {
		chip: 'border-destructive/30 bg-destructive/10 text-destructive',
		dot: 'from-destructive to-destructive/40',
		glow: 'from-destructive/15 to-destructive/5'
	},
	foreground: {
		chip: 'border-border/60 bg-muted/40 text-foreground',
		dot: 'from-foreground to-foreground/40',
		glow: 'from-foreground/15 to-foreground/5'
	}
}
