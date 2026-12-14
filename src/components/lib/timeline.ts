import { Event_Type } from '@/shared/gql/cms/graphql'

/** Медиа/текстовый блок события, нормализованный для рендера */
export type TimelineBlock =
	| { kind: 'youtube'; url: string; caption?: string | null }
	| { kind: 'video'; videoSlug: string; videoTitle?: string | null; caption?: string | null }
	| { kind: 'quote'; text: string; author?: string | null }
	| { kind: 'report'; title?: string | null }

export type YoutubeBlock = Extract<TimelineBlock, { kind: 'youtube' }>
export type VideoBlock = Extract<TimelineBlock, { kind: 'video' }>

/** Событие, подготовленное к рендеру в таймлайне */
export type TimelineEvent = {
	id: number
	title: string
	date: string
	type: Event_Type
	description?: string | null
	coverUrl?: string | null
	coverAlt?: string | null
	videoSlug?: string | null
	blocks: TimelineBlock[]
}

/**
 * Структурный тип: покрывает event-доки из GetStreamerGrids (внутри сетки),
 * GetEvents (через EventStreamers) и soloEvents из GetStreamerStats.
 * У Event больше нет contentBlocks — медиа-блоки выводятся из полей события.
 */
type RawEventDoc = {
	id: number
	title: string
	date: string
	type: Event_Type
	description?: string | null
	videoSlug?: string | null
	cover?: { url?: string | null; alt?: string | null } | null
}

export function toTimelineEvent(doc: RawEventDoc): TimelineEvent {
	const blocks: TimelineBlock[] = []

	// Единственное «медиа» события сейчас — привязанное видео (videoSlug)
	if (doc.videoSlug) blocks.push({ kind: 'video', videoSlug: doc.videoSlug })

	return {
		id: doc.id,
		title: doc.title,
		date: doc.date,
		type: doc.type,
		description: doc.description,
		coverUrl: doc.cover?.url ?? null,
		coverAlt: doc.cover?.alt ?? null,
		videoSlug: doc.videoSlug ?? null,
		blocks
	}
}
