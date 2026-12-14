import { payloadQuery } from '@/libs/payload-graphql'

import { EventsTab } from '@/components/events/EventsTab'
import { GetEventsPageDocument } from '@/shared/gql/cms/graphql'

export default async function EventsPage() {
	const data = await payloadQuery(GetEventsPageDocument, { limit: 100 })

	return (
		<div className='bg-background min-h-screen'>
			<div className='mx-auto max-w-6xl px-4 py-12 sm:px-6'>
				<div className='mb-10'>
					<h1 className='text-title text-4xl font-black tracking-tight sm:text-5xl'>События</h1>
					<p className='text-muted-foreground mt-2 text-sm'>{data.Events?.totalDocs ?? 0} событий в архиве</p>
				</div>
				<EventsTab events={data.Events?.docs ?? []} />
			</div>
		</div>
	)
}
