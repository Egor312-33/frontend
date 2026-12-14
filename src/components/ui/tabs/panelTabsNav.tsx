'use client'

import { Tab, TabGroup, TabList, TabPanel, TabPanels } from '@headlessui/react'
import { cva } from 'class-variance-authority'
import { motion } from 'framer-motion'
import { DynamicIcon } from 'lucide-react/dynamic'
import dynamicIconImports from 'lucide-react/dynamicIconImports'
import type { MouseEvent, ReactNode } from 'react'
import { useRef } from 'react'

import { cn } from '@/components/lib/utils'

type Tone = 'primary' | 'accent' | 'destructive' | 'foreground'

const pill = cva(
	'group focus-visible:ring-ring relative flex shrink-0 snap-start cursor-pointer items-center gap-2.5 rounded-xl px-3.5 py-2 text-sm font-semibold whitespace-nowrap transition-colors outline-none focus-visible:ring-2',
	{
		variants: {
			tone: {
				primary: '',
				accent: '',
				destructive: '',
				foreground: ''
			},
			selected: { true: '', false: '' }
		},
		compoundVariants: [
			{ selected: true, tone: 'primary', class: 'text-primary' },
			{ selected: true, tone: 'accent', class: 'text-accent' },
			{ selected: true, tone: 'destructive', class: 'text-destructive' },
			{ selected: true, tone: 'foreground', class: 'text-foreground' },
			{ selected: false, class: 'text-muted-foreground' }
		],
		defaultVariants: { tone: 'primary', selected: false }
	}
)

const pillIndicator = cva('absolute inset-0 rounded-xl border shadow-[var(--shadow-primary-sm)]', {
	variants: {
		tone: {
			primary: 'border-primary/40 bg-primary/10',
			accent: 'border-accent/40 bg-accent/10',
			destructive: 'border-destructive/40 bg-destructive/10',
			foreground: 'border-border/60 bg-foreground/10'
		}
	},
	defaultVariants: { tone: 'primary' }
})

const countChip = cva('min-w-5 rounded-full px-1.5 py-0.5 text-center text-[10px] font-bold tabular-nums', {
	variants: {
		tone: {
			primary: 'bg-primary/15 text-primary',
			accent: 'bg-accent/15 text-accent',
			destructive: 'bg-destructive/15 text-destructive',
			foreground: 'bg-foreground/15 text-foreground'
		},
		selected: { true: '', false: 'bg-muted/60 text-muted-foreground' }
	},
	defaultVariants: { tone: 'primary', selected: false }
})

const toneText = cva('', {
	variants: {
		tone: {
			primary: 'text-primary',
			accent: 'text-accent',
			destructive: 'text-destructive',
			foreground: 'text-foreground'
		}
	},
	defaultVariants: { tone: 'primary' }
})

type PanelTabConfig<T extends string> = {
	key: T
	label: string
	icon?: keyof typeof dynamicIconImports
	tone?: Tone
	count?: number
	content: ReactNode
}

type PanelTabsNavProps<T extends string> = {
	tabs: readonly PanelTabConfig<T>[]
	ariaLabel: string
	keepMounted?: boolean
	className?: string
}

export function PanelTabsNav<T extends string>({
	tabs,
	ariaLabel,
	keepMounted = false,
	className
}: PanelTabsNavProps<T>) {
	const listRef = useRef<HTMLElement>(null)
	const drag = useRef({ isDown: false, startX: 0, scrollLeft: 0, moved: false })

	function onPointerDown(e: MouseEvent) {
		const el = listRef.current
		if (!el) return
		drag.current.isDown = true
		drag.current.moved = false
		drag.current.startX = e.pageX - el.offsetLeft
		drag.current.scrollLeft = el.scrollLeft
	}

	function onPointerLeaveOrUp() {
		drag.current.isDown = false
	}

	function onPointerMove(e: MouseEvent) {
		const el = listRef.current
		if (!drag.current.isDown || !el) return
		e.preventDefault()
		const x = e.pageX - el.offsetLeft
		const walk = x - drag.current.startX
		if (Math.abs(walk) > 3) drag.current.moved = true
		el.scrollLeft = drag.current.scrollLeft - walk
	}

	function onClickCapture(e: MouseEvent) {
		if (drag.current.moved) {
			e.preventDefault()
			e.stopPropagation()
		}
	}

	return (
		<TabGroup>
			<TabList
				as='nav'
				ref={listRef}
				aria-label={ariaLabel}
				onMouseDown={onPointerDown}
				onMouseLeave={onPointerLeaveOrUp}
				onMouseUp={onPointerLeaveOrUp}
				onMouseMove={onPointerMove}
				onClickCapture={onClickCapture}
				style={{ WebkitOverflowScrolling: 'touch' }}
				className={cn(
					'border-border/50 bg-card/40 nice-scrollbar mb-8 flex cursor-grab touch-pan-x snap-x snap-mandatory gap-1.5 overflow-x-auto overscroll-x-contain scroll-smooth rounded-2xl border p-1.5 backdrop-blur-xl select-none active:cursor-grabbing',
					className
				)}
			>
				{tabs.map(tab => {
					const tone = tab.tone ?? 'primary'

					return (
						<Tab key={tab.key} className={pill({ tone, selected: false })}>
							{({ selected }) => (
								<>
									{selected && (
										<motion.span
											layoutId={`content-tab-pill-${ariaLabel}`}
											aria-hidden
											className={pillIndicator({ tone })}
											transition={{ type: 'spring', stiffness: 380, damping: 30 }}
										/>
									)}
									{tab.icon && (
										<DynamicIcon
											name={tab.icon}
											className={cn(
												'relative h-3.5 w-3.5',
												selected ? toneText({ tone }) : 'text-muted-foreground'
											)}
										/>
									)}
									<span
										className={cn(
											'relative',
											selected ? toneText({ tone }) : 'text-muted-foreground'
										)}
									>
										{tab.label}
									</span>
									{tab.count !== undefined && (
										<span className={cn('relative', countChip({ tone, selected }))}>
											{tab.count}
										</span>
									)}
								</>
							)}
						</Tab>
					)
				})}
			</TabList>

			<TabPanels>
				{tabs.map(tab => (
					<TabPanel key={tab.key} unmount={!keepMounted}>
						{tab.content}
					</TabPanel>
				))}
			</TabPanels>
		</TabGroup>
	)
}
