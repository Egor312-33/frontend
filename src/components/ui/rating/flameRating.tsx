import { Flame, LogIn } from 'lucide-react'
import Link from 'next/link'

import { cn } from '@/components/lib/utils'

const FLAME_SCALE: Record<
	number,
	{ idle: string; hot: string; border: string; bg: string; text: string; glow: string }
> = {
	1: {
		idle: 'text-flame-1/50',
		hot: 'text-flame-1',
		border: 'border-flame-1/40',
		bg: 'bg-flame-1/15',
		text: 'text-flame-1',
		glow: 'shadow-(--shadow-flame-1)'
	},
	2: {
		idle: 'text-flame-2/50',
		hot: 'text-flame-2',
		border: 'border-flame-2/40',
		bg: 'bg-flame-2/15',
		text: 'text-flame-2',
		glow: 'shadow-(--shadow-flame-2)'
	},
	3: {
		idle: 'text-flame-3/50',
		hot: 'text-flame-3',
		border: 'border-flame-3/40',
		bg: 'bg-flame-3/15',
		text: 'text-flame-3',
		glow: 'shadow-(--shadow-flame-3)'
	},
	4: {
		idle: 'text-flame-4/50',
		hot: 'text-flame-4',
		border: 'border-flame-4/40',
		bg: 'bg-flame-4/15',
		text: 'text-flame-4',
		glow: 'shadow-(--shadow-flame-4)'
	},
	5: {
		idle: 'text-accent-2/50',
		hot: 'text-accent-2',
		border: 'border-accent-2/40',
		bg: 'bg-accent-2/15',
		text: 'text-accent-2',
		glow: 'shadow-(--shadow-flame-5)'
	}
}

function flameTone(value: number, selected: boolean): string {
	const scale = FLAME_SCALE[value]
	return selected ? scale.hot : scale.idle
}

function getAvgTone(avg: number, count: number): { border: string; bg: string; text: string; glow: string } {
	if (count === 0) {
		return { border: 'border-border/40', bg: 'bg-muted/30', text: 'text-muted-foreground', glow: '' }
	}

	const level = Math.min(5, Math.max(1, Math.ceil(avg)))
	return FLAME_SCALE[level]
}

interface FlameRatingProps {
	avg: number
	count: number
	myRating: number | null
	isAuthed: boolean
	isLoading: boolean
	isOpen: boolean
	onToggle: () => void
	onRate: (value: number) => void
}

export function FlameRating({ avg, count, myRating, isAuthed, isLoading, isOpen, onToggle, onRate }: FlameRatingProps) {
	const avgTone = getAvgTone(avg, count)

	return (
		<div
			className={cn(
				'rounded-2xl border bg-linear-to-br p-4 transition-all duration-300',
				myRating !== null ? avgTone.border : 'border-border/40',
				myRating !== null && avgTone.glow && 'shadow-(--shadow-flame-soft)'
			)}
		>
			<div className='flex items-center justify-between gap-3'>
				<div className='flex items-center gap-3'>
					<span
						className={cn(
							'flex h-11 w-11 items-center justify-center rounded-xl border transition-all duration-500',
							avgTone.border,
							avgTone.bg,
							avgTone.text,
							count > 0 && avgTone.glow
						)}
					>
						<Flame className='h-5 w-5 fill-current' />
					</span>
					<div>
						{isLoading ? (
							<span className='bg-muted block h-6 w-14 animate-pulse rounded' />
						) : (
							<p className={cn('text-xl leading-none font-black tabular-nums', avgTone.text)}>
								{count > 0 ? avg.toFixed(1) : '—'}
							</p>
						)}
						<p className='text-muted-foreground mt-1 text-[11px]'>
							{count > 0 ? `${count} оценок` : 'Ещё нет оценок'}
							{myRating !== null && ' · ваша учтена'}
						</p>
					</div>
				</div>

				{isAuthed ? (
					<button
						type='button'
						onClick={onToggle}
						className={cn(
							'rounded-lg border px-3 py-1.5 text-xs font-bold tracking-wider uppercase transition-colors',
							myRating !== null
								? cn(avgTone.border, avgTone.bg, avgTone.text, 'hover:brightness-110')
								: 'border-accent-2/30 text-accent-2 hover:bg-accent-2/10'
						)}
					>
						{isOpen ? 'Скрыть' : myRating === null ? 'Оценить' : 'Изменить'}
					</button>
				) : (
					<span className='border-border/40 bg-muted/30 text-muted-foreground rounded-lg border border-dashed px-3 py-1.5 text-[10px] font-semibold tracking-wider uppercase'>
						Вход для оценки
					</span>
				)}
			</div>

			{isOpen && isAuthed && (
				<div className='border-border/40 mt-4 flex items-start justify-between gap-1 border-t pt-4'>
					{[1, 2, 3, 4, 5].map(value => {
						const selected = myRating !== null && value <= myRating
						return (
							<button
								key={value}
								type='button'
								onClick={() => onRate(value)}
								aria-label={`Оценка ${value} из 5`}
								className='group hover:bg-accent-2/5 flex flex-1 flex-col items-center gap-1 rounded-lg py-1 transition-colors'
							>
								<Flame
									className={cn(
										'h-7 w-7 transition-all duration-200 group-hover:scale-125',
										flameTone(value, selected),
										selected && 'fill-current drop-shadow-[0_0_6px_currentColor]'
									)}
								/>
								<span
									className={cn(
										'text-[10px] font-bold tabular-nums',
										selected ? flameTone(value, true) : 'text-muted-foreground/50'
									)}
								>
									{value}
								</span>
							</button>
						)
					})}
				</div>
			)}

			{isOpen && !isAuthed && (
				<div className='border-border/40 mt-4 flex items-center gap-3 border-t pt-4'>
					<LogIn className='text-muted-foreground h-4 w-4 shrink-0' />
					<p className='text-muted-foreground text-xs leading-relaxed'>
						Войдите в аккаунт, чтобы поставить оценку.
					</p>
					<Link
						href='/auth/login'
						className='border-primary/40 text-primary hover:bg-primary/10 shrink-0 rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors'
					>
						Войти
					</Link>
				</div>
			)}
		</div>
	)
}
