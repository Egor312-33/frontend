import { cache } from 'react'

import { payloadQuery } from '@/libs/payload-graphql'
import {
	GetStreamerGridsDocument,
	type GetStreamerGridsQuery,
	GetStreamerPageDocument,
	type GetStreamerPageQuery,
	GetStreamerPhotosDocument,
	type GetStreamerPhotosQuery,
	GetStreamerStatsDocument,
	type GetStreamerStatsQuery
} from '@/shared/gql/cms/graphql'

export type StreamerDoc = NonNullable<GetStreamerPageQuery['Streamers']>['docs'][number]
export type StreamerAlbums = NonNullable<GetStreamerPhotosQuery['albums']>['docs']
export type StreamerLoosePhotos = NonNullable<
	NonNullable<GetStreamerPhotosQuery['photoLinks']>['docs'][number]['photo']
>[]

export const getStreamerBySlug = cache(async (slug: string) => {
	const data = await payloadQuery(GetStreamerPageDocument, { slug })
	return data.Streamers?.docs[0] ?? null
})

export const getStreamerGridsForStreamer = cache(async (streamerId: number) => {
	const data = await payloadQuery(GetStreamerGridsDocument, { streamerId })

	// StreamGridStreamers уже является связью «стример ↔ сетка».
	// Не фильтруем события по EventStreamers: старые данные CMS могут содержать
	// участие только на уровне сетки, без дублирующей записи для каждого события.
	const seenGridIds = new Set<number>()
	return (data.grids?.docs ?? [])
		.map(link => link.streamGrid)
		.filter((grid): grid is NonNullable<typeof grid> => {
			if (!grid || seenGridIds.has(grid.id)) return false
			seenGridIds.add(grid.id)
			return true
		})
})

export const getStreamerStatsForStreamer = cache(async (streamerId: number) => {
	const data = await payloadQuery(GetStreamerStatsDocument, {
		streamerId,
		streamerIdInt: streamerId
	})

	// События стримера, отсортированные по дате (свежие сверху)
	const events = (data.eventLinks?.docs ?? [])
		.map(link => link.event)
		.filter((event): event is NonNullable<typeof event> => event !== null)
		.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())

	const soloEvents = events.filter(event => !event.grid)

	return {
		allCount: data.eventLinks?.totalDocs ?? 0,
		soloEvents: soloEvents.slice(0, 50),
		recentEvents: events.slice(0, 5),
		gridCounts: data.gridCounts
	}
})

export const getStreamerPhotosForStreamer = cache(async (streamerId: number) => {
	const data = await payloadQuery(GetStreamerPhotosDocument, { streamerId })

	// Фото стримера из связки PhotoStreamers
	const photos = (data.photoLinks?.docs ?? [])
		.map(link => link.photo)
		.filter((photo): photo is NonNullable<typeof photo> => photo !== null)
	const photoIds = new Set(photos.map(photo => photo.id))

	// Альбомы, содержащие хотя бы одно фото стримера
	const albums = (data.albums?.docs ?? [])
		.map(album => ({
			...album,
			photos: {
				...album.photos,
				docs: (album.photos?.docs ?? []).filter(item => item.photo && photoIds.has(item.photo.id))
			}
		}))
		.filter(album => (album.photos.docs ?? []).length > 0)

	// «Просто фото» — стримерские фото, не попавшие ни в один альбом
	const inAlbum = new Set(
		albums.flatMap(album => (album.photos.docs ?? []).map(item => item.photo?.id).filter((id): id is string => typeof id === 'string'))
	)
	const loosePhotos = photos.filter(photo => !inAlbum.has(photo.id))

	return { albums, loosePhotos }
})
