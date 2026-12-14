import { notFound } from 'next/navigation'

import { StatsTabView } from '@/components/blocks/stats/StatsTabView'

import { getStreamerBySlug, getStreamerStatsForStreamer } from '../_data'

export default async function StreamerStatsPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params

	const streamer = await getStreamerBySlug(slug)
	if (!streamer) return notFound()

	const stats = await getStreamerStatsForStreamer(streamer.id)

	const counts = {
		all: stats.allCount,
		events: stats.soloEvents.length,
		...stats.gridCounts
	}

	return <StatsTabView counts={counts} events={stats.recentEvents} />
}
