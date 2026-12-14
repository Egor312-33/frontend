import Image from 'next/image'

import { cn } from '@/components/lib/utils'

const SIZE = {
	sm: { box: 'h-7 w-7 text-[10px]', px: 28 },
	md: { box: 'h-9 w-9 text-xs', px: 36 },
	lg: { box: 'h-12 w-12 text-sm', px: 48 }
} as const

interface AvatarProps {
	name: string
	src?: string
	size?: keyof typeof SIZE
	className?: string
}

export function Avatar({ name, src, size = 'md', className }: AvatarProps) {
	const { box, px } = SIZE[size]

	if (src) {
		return (
			<Image
				src={src}
				alt=''
				width={px}
				height={px}
				className={cn('border-border/40 shrink-0 rounded-full border object-cover', box, className)}
			/>
		)
	}

	return (
		<span
			aria-hidden
			className={cn(
				'border-primary/30 bg-primary/15 text-primary flex shrink-0 items-center justify-center rounded-full border font-bold',
				box,
				className
			)}
		>
			{initials(name)}
		</span>
	)
}

function initials(name: string): string {
	const parts = name.split(/[\s_.-]+/).filter(Boolean)
	if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase()
	return name.slice(0, 2).toUpperCase() || '??'
}
