import { Layers } from 'lucide-react'
import { notFound } from 'next/navigation'

import { EpochsSidebar } from '@/components/blocks/eposhs/EpochsSidebar'
import { EventTimelineBlock } from '@/components/blocks/universal/EventTimelineBlock'
import { toTimelineEvent } from '@/components/lib/timeline'
import { PanelTabsNav } from '@/components/ui/tabs/panelTabsNav'

import { getStreamerBySlug, getStreamerGridsForStreamer, getStreamerStatsForStreamer } from './_data'
import { CATEGORIES, type CategoryKey } from '@/constants/cms/categories/categories'

export default async function StreamerFeedPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params

	const streamer = await getStreamerBySlug(slug)
	if (!streamer) return notFound()

	const [grids, stats] = await Promise.all([
		getStreamerGridsForStreamer(streamer.id),
		getStreamerStatsForStreamer(streamer.id)
	])

	const counts = {
		all: stats.allCount,
		events: stats.soloEvents.length,
		...stats.gridCounts
	}

	const gridSections = grids.map(grid => ({
		id: grid.id,
		title: grid.title,
		type: grid.type,
		coverUrl: grid.cover?.url ?? null,
		coverAlt: grid.cover?.alt ?? null,
		events: (grid.events?.docs ?? []).map(toTimelineEvent)
	}))

	const soloEvents = stats.soloEvents.map(toTimelineEvent)

	function getCategoryContent(category: CategoryKey) {
		// «События» — только одиночные события (вне сеток), а не все гриды
		const visibleGrids =
			category === 'events' ? [] : gridSections.filter(g => category === 'all' || g.type === category)
		const showSolo = category === 'all' || category === 'events'

		const hasContent = visibleGrids.length > 0 || (showSolo && soloEvents.length > 0)
		if (!hasContent) return <EmptyCategory />

		return (
			<div className='space-y-12'>
				{visibleGrids.map(section => (
					<EventTimelineBlock
						key={section.id}
						title={section.title}
						type={section.type}
						coverUrl={section.coverUrl}
						coverAlt={section.coverAlt}
						events={section.events}
					/>
				))}

				{showSolo && soloEvents.length > 0 && <EventTimelineBlock title='События' events={soloEvents} />}
			</div>
		)
	}

	const tabs = CATEGORIES.map(cat => ({
		key: cat.key,
		label: cat.label,
		icon: cat.icon,
		tone: cat.tone,
		count: counts[cat.key] ?? 0,
		content: getCategoryContent(cat.key)
	}))

	return (
		<div className='grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]'>
			<div className='min-w-0'>
				<PanelTabsNav<CategoryKey> ariaLabel='Категории' tabs={tabs} />
			</div>

			<EpochsSidebar epochs={streamer.epochs?.docs} />
		</div>
	)
}

function EmptyCategory() {
	return (
		<div className='border-border/50 bg-card/30 flex flex-col items-center gap-3 rounded-2xl border border-dashed p-12 text-center'>
			<div className='border-border/50 bg-muted/30 text-muted-foreground flex h-12 w-12 items-center justify-center rounded-xl border'>
				<Layers className='h-5 w-5' />
			</div>
			<div>
				<p className='text-foreground text-sm font-semibold'>Здесь пока пусто</p>
				<p className='text-muted-foreground mt-1 text-xs'>В этой категории ещё нет эфиров — загляните позже</p>
			</div>
		</div>
	)
}
