import { notFound } from 'next/navigation'

import { EventPageView } from '@/components/events/EventPageView'
import type { EventParticipant } from '@/components/events/types'
import { payloadQuery } from '@/libs/payload-graphql'
import { GetEventByIdDocument, GetEventParticipantsDocument } from '@/shared/gql/cms/graphql'

export default async function EventPage({ params }: { params: Promise<{ id: string }> }) {
	const { id } = await params

	const data = await payloadQuery(GetEventByIdDocument, { id: Number(id) })
	if (!data?.Event) notFound()

	const participantsData = await payloadQuery(GetEventParticipantsDocument, { eventId: Number(id) })
	const participants = (participantsData.EventStreamers?.docs ?? [])
		.map(doc => doc.streamer)
		.filter((streamer): streamer is EventParticipant => Boolean(streamer))

	return (
		<div className='bg-background min-h-screen'>
			<div className='mx-auto max-w-4xl px-4 py-12 sm:px-6'>
				<EventPageView event={data.Event} participants={participants} />
			</div>
		</div>
	)
}
