// src/components/blocks/universal/EventTimelineBlock.tsx
'use client'

import { AlertTriangle, Calendar, Play, Quote } from 'lucide-react'
import { DynamicIcon } from 'lucide-react/dynamic'
import Image from 'next/image'
import Link from 'next/link'

import { cn } from '@/components/lib/utils'

import type { TimelineBlock, TimelineEvent } from '../../lib/timeline'
import { YoutubeEmbedBlock } from '../universal/YoutubeEmbedBlock'

import { CATEGORIES, type Category } from '@/constants/cms/categories/categories'
import { CATEGORY_TONE_STYLES } from '@/constants/cms/categories/eventStreamers.categories'
import { EVENT_TONE, EVENT_TYPE_LABELS } from '@/constants/cms/categories/eventTypeCategories'
import { Event_Type } from '@/shared/gql/cms/graphql'
import { formatDateClient } from '@/utils/format-date-client'

type EventTimelineProps = {
	title?: string | null
	type?: string | null
	coverUrl?: string | null
	coverAlt?: string | null
	events: TimelineEvent[]
}

const BASE_BADGE =
	'inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-[10px] font-bold tracking-wider uppercase'

/** 1 эфир / 2 эфира / 5 эфиров */
function pluralEpisodes(count: number): string {
	const mod10 = count % 10
	const mod100 = count % 100
	if (mod10 === 1 && mod100 !== 11) return 'эфир'
	if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'эфира'
	return 'эфиров'
}

export function EventTimelineBlock({ title, type, coverUrl, coverAlt, events }: EventTimelineProps) {
	if (events.length === 0) return null

	const meta = CATEGORIES.find(c => c.key === type)
	const icon = meta?.icon ?? 'calendar-days'
	const tone = meta?.tone ?? 'primary'

	return (
		<section className='w-full'>
			{coverUrl && (
				<div className='border-border/50 relative mb-6 aspect-[21/9] w-full overflow-hidden rounded-2xl border'>
					<Image
						src={coverUrl}
						alt={coverAlt || title || 'cover'}
						fill
						className='object-cover'
						sizes='(max-width: 768px) 100vw, 800px'
					/>
					<div
						className='from-overlay-bg/80 pointer-events-none absolute inset-0 bg-gradient-to-t to-transparent'
						aria-hidden
					/>
				</div>
			)}

			<header className='mb-6 flex items-center gap-3'>
				<span
					className={cn(
						'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border',
						CATEGORY_TONE_STYLES[tone].chip
					)}
				>
					<DynamicIcon name={icon} className='h-5 w-5' />
				</span>
				<div className='min-w-0'>
					<h2 className='truncate text-xl font-black tracking-tight sm:text-2xl'>{title}</h2>
					<p className='text-muted-foreground mt-0.5 flex flex-wrap items-center gap-2 text-xs'>
						{meta && meta.label !== title && (
							<span className='font-semibold tracking-wider uppercase'>{meta.label}</span>
						)}
						{meta && meta.label !== title && (
							<span className='bg-muted-foreground/40 h-1 w-1 rounded-full' aria-hidden />
						)}
						<span className='tabular-nums'>
							{events.length} {pluralEpisodes(events.length)}
						</span>
					</p>
				</div>
			</header>

			<div className='relative'>
				<div
					className='from-border/80 via-border/40 absolute top-0 bottom-0 left-[7px] w-px bg-gradient-to-b to-transparent sm:left-[9px]'
					aria-hidden
				/>

				<div className='space-y-4 pl-8 sm:pl-10'>
					{events.map(event => (
						<TimelineCard key={event.id} event={event} tone={tone} />
					))}
				</div>
			</div>
		</section>
	)
}

function TimelineCard({ event, tone }: { event: TimelineEvent; tone: Category['tone'] }) {
	return (
		<div className='group relative'>
			<div
				className={cn(
					'border-background absolute top-6 -left-8 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 bg-gradient-to-br transition-transform duration-300 group-hover:scale-125 sm:-left-10 sm:h-4 sm:w-4',
					CATEGORY_TONE_STYLES[tone].dot
				)}
			>
				<div className='bg-background h-1.5 w-1.5 rounded-full sm:h-2 sm:w-2' />
			</div>

			<article className='border-border/50 from-card/80 to-card/40 hover:border-primary/40 relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 backdrop-blur-sm transition-all duration-300 hover:shadow-[var(--shadow-primary-sm)] sm:p-5'>
				<div
					className={cn(
						'pointer-events-none absolute -top-12 -right-12 h-32 w-32 rounded-full bg-gradient-to-br opacity-0 blur-3xl transition-opacity duration-500 group-hover:opacity-60',
						CATEGORY_TONE_STYLES[tone].glow
					)}
					aria-hidden
				/>

				<div className='relative flex flex-wrap items-center justify-between gap-2'>
					<span className='bg-muted/40 text-muted-foreground inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-medium'>
						<Calendar className='h-3.5 w-3.5' />
						<time dateTime={event.date}>{formatDateClient(event.date)}</time>
					</span>

					<span className={cn(BASE_BADGE, CATEGORY_TONE_STYLES[EVENT_TONE[event.type]].chip)}>
						{EVENT_TYPE_LABELS[event.type]}
					</span>
				</div>

				<h3 className='relative mt-3 text-base leading-snug font-bold sm:text-lg'>{event.title}</h3>

				{event.description && (
					<p className='text-muted-foreground relative mt-2 text-sm leading-relaxed'>{event.description}</p>
				)}

				<EventMedia event={event} />
			</article>
		</div>
	)
}

/**
 * Медиа события. У стрима видео есть всегда:
 * youtube-embed → карточка видео из video-service → плейсхолдер «Запись появится позже».
 */
function EventMedia({ event }: { event: TimelineEvent }) {
	const youtubeBlock = event.blocks.find(
		(b): b is Extract<TimelineBlock, { kind: 'youtube' }> => b.kind === 'youtube'
	)
	const videoBlock = event.blocks.find((b): b is Extract<TimelineBlock, { kind: 'video' }> => b.kind === 'video')
	const textBlocks = event.blocks.filter(b => b.kind === 'quote' || b.kind === 'report')

	const videoSlug = videoBlock?.videoSlug ?? event.videoSlug ?? null
	const isStream = event.type === Event_Type.Stream
	const showMedia = Boolean(youtubeBlock) || Boolean(videoSlug) || isStream

	if (!showMedia && textBlocks.length === 0) return null

	return (
		<>
			{showMedia && (
				<div className='relative mt-4'>
					{youtubeBlock ? (
						<YoutubeEmbedBlock
							url={youtubeBlock.url}
							caption={youtubeBlock.caption}
							compact
							className='mt-0'
						/>
					) : videoSlug ? (
						<VideoLinkCard
							videoSlug={videoSlug}
							videoTitle={videoBlock?.videoTitle ?? event.title}
							caption={videoBlock?.caption ?? null}
						/>
					) : (
						<VideoPlaceholder />
					)}
				</div>
			)}

			{textBlocks.length > 0 && (
				<div className='relative mt-4 space-y-4'>
					{textBlocks.map((block, i) => (
						<TextBlockRenderer key={`${block.kind}-${i}`} block={block} />
					))}
				</div>
			)}
		</>
	)
}

function VideoLinkCard({
	videoSlug,
	videoTitle,
	caption
}: {
	videoSlug: string
	videoTitle?: string | null
	caption?: string | null
}) {
	return (
		<Link
			href={`/video?v=${videoSlug}`}
			className='border-primary/30 bg-primary/5 hover:border-primary/50 hover:bg-primary/10 group/video flex items-center gap-3 rounded-xl border p-3 transition-colors'
		>
			<span className='bg-primary text-primary-foreground flex h-10 w-10 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 group-hover/video:scale-105'>
				<Play className='h-4 w-4 fill-current' />
			</span>
			<span className='min-w-0'>
				<span className='text-foreground block truncate text-sm font-semibold'>
					{videoTitle ?? 'Видео события'}
				</span>
				{caption && <span className='text-muted-foreground block truncate text-xs'>{caption}</span>}
			</span>
		</Link>
	)
}

function VideoPlaceholder() {
	return (
		<div className='border-border/40 bg-muted/20 flex items-center gap-3 rounded-xl border border-dashed p-3'>
			<span className='border-border/50 bg-card text-muted-foreground flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border'>
				<Play className='h-4 w-4' />
			</span>
			<span className='min-w-0'>
				<span className='text-foreground/80 block text-xs font-semibold'>Запись стрима</span>
				<span className='text-muted-foreground block text-[11px]'>Видео появится позже</span>
			</span>
		</div>
	)
}

function TextBlockRenderer({ block }: { block: TimelineBlock }) {
	if (block.kind === 'quote') {
		return (
			<blockquote className='relative py-2 pl-5'>
				<div className='from-primary to-primary/40 absolute top-1 bottom-1 left-0 w-0.5 rounded-full bg-gradient-to-b' />
				<Quote className='text-primary/50 absolute top-0 left-1 h-3.5 w-3.5' />
				<p className='text-foreground/90 pl-6 text-sm leading-relaxed italic'>{block.text}</p>
				{block.author && (
					<footer className='text-muted-foreground mt-1.5 pl-6 text-xs'>— {block.author}</footer>
				)}
			</blockquote>
		)
	}

	if (block.kind === 'report') {
		return (
			<div className='border-destructive/20 bg-destructive/5 rounded-lg border p-3'>
				{block.title && (
					<p className='text-destructive/80 flex items-center gap-2 text-xs font-bold tracking-wider uppercase'>
						<AlertTriangle className='h-3 w-3' />
						{block.title}
					</p>
				)}
			</div>
		)
	}

	return null
}
