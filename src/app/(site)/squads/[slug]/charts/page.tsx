import { notFound } from 'next/navigation'

import { SquadCharts } from '@/components/squads/squad/charts/SquadCharts/SquadCharts'

import { getSquadBySlug, getSquadEventStatsForSquad } from '../_data'

export default async function SquadChartsPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params
	const squad = await getSquadBySlug(slug)
	if (!squad) notFound()

	return (
		<SquadCharts
			stats={await getSquadEventStatsForSquad(slug)}
			epochs={squad.epochs?.docs ?? []}
			currentMembers={squad.currentMembers?.docs ?? []}
			pastMembers={squad.pastMembers?.docs ?? []}
		/>
	)
}
