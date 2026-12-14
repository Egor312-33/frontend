import { render, screen } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'

import { SquadCharts } from './SquadCharts'
import type { SquadEventStats } from '@/app/(site)/squads/[slug]/_data'
import { Event_Type, type GetSquadPageQuery } from '@/shared/gql/cms/graphql'

type EpochDoc = NonNullable<NonNullable<GetSquadPageQuery['Squads']>['docs'][number]['epochs']>['docs'][number]
type CurrentMember = NonNullable<
	NonNullable<GetSquadPageQuery['Squads']>['docs'][number]['currentMembers']
>['docs'][number]
type PastMember = NonNullable<NonNullable<GetSquadPageQuery['Squads']>['docs'][number]['pastMembers']>['docs'][number]

vi.mock('recharts', async () => {
	const actual = await vi.importActual<typeof import('recharts')>('recharts')
	return {
		...actual,
		ResponsiveContainer: ({ children }: { children: ReactNode }) => <div>{children}</div>
	}
})

const stats: SquadEventStats = {
	totalEvents: 12,
	eventsByMonth: [
		{ month: '2026-06', count: 5 },
		{ month: '2026-07', count: 7 }
	],
	eventsByType: [
		{ type: Event_Type.Stream, count: 8 },
		{ type: Event_Type.Trip, count: 4 }
	]
}

const epochs = [{ id: 1 }, { id: 2 }] as unknown as EpochDoc[]
const currentMembers = [{ id: 1 }] as unknown as CurrentMember[]
const pastMembers = [{ id: 2 }, { id: 3 }] as unknown as PastMember[]

describe('SquadCharts', () => {
	it('рендерит заголовок и три секции статистики', () => {
		render(
			<SquadCharts stats={stats} epochs={epochs} currentMembers={currentMembers} pastMembers={pastMembers} />
		)

		expect(screen.getByText('Статистика сквада')).toBeInTheDocument()
		expect(screen.getByText('Активность по времени')).toBeInTheDocument()
		expect(screen.getByText('Типы событий')).toBeInTheDocument()
		expect(screen.getByText('Показатели сквада')).toBeInTheDocument()
	})

	it('не падает на пустых данных', () => {
		render(
			<SquadCharts
				stats={{ totalEvents: 0, eventsByMonth: [], eventsByType: [] }}
				epochs={[]}
				currentMembers={[]}
				pastMembers={[]}
			/>
		)
		expect(screen.getByText('Статистика сквада')).toBeInTheDocument()
	})
})