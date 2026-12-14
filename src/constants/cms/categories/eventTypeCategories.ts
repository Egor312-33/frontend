import type { Category } from './categories'
import { Event_Type } from '@/shared/gql/cms/graphql'

export const EVENT_TYPE_LABELS: Record<Event_Type, string> = {
	[Event_Type.Stream]: 'Стрим',
	[Event_Type.Trip]: 'Поездка',
	[Event_Type.Tournament]: 'Турнир',
	[Event_Type.Collab]: 'Коллаб',
	[Event_Type.Announcement]: 'Анонс'
}

export const EVENT_TONE: Record<Event_Type, Category['tone']> = {
	[Event_Type.Stream]: 'primary',
	[Event_Type.Trip]: 'accent',
	[Event_Type.Tournament]: 'primary',
	[Event_Type.Collab]: 'foreground',
	[Event_Type.Announcement]: 'destructive'
}
