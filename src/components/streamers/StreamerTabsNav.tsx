// components/streamers/StreamerTabsNav.tsx
'use client'

import { BarChart3, Calendar, Image as ImageIcon, Info, type LucideIcon } from 'lucide-react'
import { useParams } from 'next/navigation'

import { RouteTabsNav } from '@/components/ui/tabs/routeTabsNav'

type TabKey = 'feed' | 'photos' | 'info' | 'stats'

const TAB_CONFIG: { key: TabKey; segment: string | null; icon: LucideIcon }[] = [
	{ key: 'feed', segment: null, icon: Calendar },
	{ key: 'photos', segment: 'photos', icon: ImageIcon },
	{ key: 'info', segment: 'info', icon: Info },
	{ key: 'stats', segment: 'stats', icon: BarChart3 }
] as const

const LABELS: Record<TabKey, string> = {
	feed: 'Лента',
	photos: 'Фото',
	info: 'Информация',
	stats: 'Статистика'
}

export function StreamerTabsNav() {
	const { slug } = useParams<{ slug: string }>()

	return <RouteTabsNav tabs={TAB_CONFIG} basePath={`/streamers/${slug}`} getLabel={key => LABELS[key]} ariaLabel='Разделы стримера' />
}
