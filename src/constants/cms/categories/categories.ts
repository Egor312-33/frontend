import dynamicIconImports from 'lucide-react/dynamicIconImports'

import { StreamGrid_Type } from '@/shared/gql/cms/graphql'

export type StreamGridCategory = StreamGrid_Type
export type CategoryKey = 'all' | 'events' | StreamGridCategory

export const CATEGORIES = [
	{ key: 'all', label: 'Все', icon: 'layers', tone: 'primary' },
	{ key: 'events', label: 'События', icon: 'calendar', tone: 'foreground' },
	{ key: StreamGrid_Type.Marathon, label: 'Марафоны', icon: 'repeat', tone: 'accent' },
	{ key: StreamGrid_Type.Tournament, label: 'Турниры', icon: 'trophy', tone: 'primary' },
	{ key: StreamGrid_Type.Series, label: 'Серии', icon: 'radio', tone: 'primary' },
	{ key: StreamGrid_Type.Collab, label: 'Коллабы', icon: 'users', tone: 'foreground' },
	{ key: StreamGrid_Type.Festival, label: 'Фестивали', icon: 'sparkles', tone: 'destructive' }
] as const satisfies readonly {
	key: CategoryKey
	label: string
	icon: keyof typeof dynamicIconImports
	tone: 'primary' | 'accent' | 'destructive' | 'foreground'
}[]

export type Category = (typeof CATEGORIES)[number]
