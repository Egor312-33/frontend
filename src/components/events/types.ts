import type { GetEventByIdQuery, GetEventsPageQuery, GetEventParticipantsQuery } from '@/shared/gql/cms/graphql'

/** Документ события для страницы-архива /events */
export type EventsPageEvent = NonNullable<GetEventsPageQuery['Events']>['docs'][number]

/** Документ события для детальной страницы /events/[id] */
export type EventDetail = NonNullable<GetEventByIdQuery['Event']>

/** Стример — участник события (из event-streamers) */
export type EventParticipant = NonNullable<
	NonNullable<GetEventParticipantsQuery['EventStreamers']>['docs'][number]['streamer']
>