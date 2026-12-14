import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { HeroBlock } from '@/components/blocks/preview/heroBlock'
import { StreamerTabsNav } from '@/components/streamers/StreamerTabsNav'

import { getStreamerBySlug } from './_data'

export default async function StreamerLayout({
	params,
	children
}: {
	params: Promise<{ slug: string }>
	children: React.ReactNode
}) {
	const { slug } = await params

	return (
		<div className='bg-background text-foreground min-h-screen'>
			<Suspense fallback={<StreamerHeroSkeleton />}>
				<StreamerHeroSection slug={slug} />
			</Suspense>

			<div className='mx-auto max-w-7xl px-4 sm:px-6'>
				<div className='pt-6'>
					<StreamerTabsNav />
				</div>
				<div className='pt-6 pb-20'>{children}</div>
			</div>
		</div>
	)
}

async function StreamerHeroSection({ slug }: { slug: string }) {
	const streamer = await getStreamerBySlug(slug)
	if (!streamer) notFound()

	return (
		<HeroBlock
			streamerInfo={{
				name: streamer.name,
				realName: streamer.realName,
				nicknames: streamer.nicknames,
				avatar: streamer.avatar,
				banner: streamer.banner
			}}
			squadHistory={streamer.squads?.docs}
		/>
	)
}

function StreamerHeroSkeleton() {
	return (
		<div className='bg-muted/30 mx-auto h-[clamp(160px,22vw,280px)] max-w-6xl animate-pulse rounded-2xl' />
	)
}
