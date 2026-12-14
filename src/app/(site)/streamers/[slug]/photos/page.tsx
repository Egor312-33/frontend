import { notFound } from 'next/navigation'

import { PhotoGallery } from '@/components/streamers/PhotoGallery'

import { getStreamerBySlug, getStreamerPhotosForStreamer } from '../_data'

export default async function StreamerPhotosPage({ params }: { params: Promise<{ slug: string }> }) {
	const { slug } = await params

	const streamer = await getStreamerBySlug(slug)
	if (!streamer) return notFound()

	const { albums, loosePhotos } = await getStreamerPhotosForStreamer(streamer.id)

	return <PhotoGallery albums={albums} loosePhotos={loosePhotos} />
}
