'use client'

import { Dialog, DialogPanel, Transition, TransitionChild } from '@headlessui/react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import { Fragment } from 'react'

import { cn } from '@/components/lib/utils'

import { PhotoSidebar } from './photoSidebar'
import type { CommentTargetType } from '@/shared/gql/server/graphql'
import { getMediaCMS } from '@/utils/get-media-source'

export type ViewerPhoto = {
	id: string
	url: string
	alt: string
	caption?: string | null
}

interface PhotoViewerModalProps {
	isOpen: boolean
	photos: ViewerPhoto[]
	index: number
	commentTargetType: CommentTargetType
	onClose: () => void
	onNavigate: (index: number) => void
}

export function PhotoViewerModal({
	isOpen,
	photos,
	index,
	commentTargetType,
	onClose,
	onNavigate
}: PhotoViewerModalProps) {
	const photo = photos[index]
	if (!photo) return null

	const hasMultiple = photos.length > 1

	const navigate = (delta: number) => {
		if (!hasMultiple) return
		onNavigate((index + delta + photos.length) % photos.length)
	}

	return (
		<Transition show={isOpen} as={Fragment} appear>
			<Dialog onClose={onClose} className='relative z-2000'>
				<TransitionChild
					as={Fragment}
					enter='ease-out duration-300'
					enterFrom='opacity-0'
					enterTo='opacity-100'
					leave='ease-in duration-200'
					leaveFrom='opacity-100'
					leaveTo='opacity-0'
				>
					<div className='bg-overlay-bg/80 fixed inset-0 backdrop-blur-sm' aria-hidden='true' />
				</TransitionChild>

				<div className='fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6'>
					<TransitionChild
						as={Fragment}
						enter='ease-out duration-300'
						enterFrom='opacity-0 scale-95'
						enterTo='opacity-100 scale-100'
						leave='ease-in duration-200'
						leaveFrom='opacity-100 scale-100'
						leaveTo='opacity-0 scale-95'
					>
						<DialogPanel className='border-border/20 bg-card flex h-[94vh] w-full max-w-[1400px] flex-col overflow-hidden rounded-2xl border shadow-(--shadow-modal-lg) md:flex-row'>
							{/* Фото */}
							<div className='bg-overlay-bg relative min-h-0 flex-1'>
								<span className='bg-overlay-bg/60 text-overlay-fg absolute top-4 left-4 z-10 rounded-lg px-2.5 py-1 text-xs font-bold tabular-nums backdrop-blur-sm'>
									{index + 1} / {photos.length}
								</span>

								<button
									type='button'
									onClick={onClose}
									aria-label='Закрыть просмотр'
									className='bg-overlay-bg/60 text-overlay-fg hover:bg-overlay-bg/90 absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-lg backdrop-blur-sm transition-colors md:hidden'
								>
									<X className='h-4 w-4' />
								</button>

								{hasMultiple && <ViewerNavButton side='left' onClick={() => navigate(-1)} />}
								{hasMultiple && <ViewerNavButton side='right' onClick={() => navigate(1)} />}

								<div className='absolute inset-4 sm:inset-6'>
									<Image
										src={getMediaCMS(photo.url)}
										alt={photo.alt}
										fill
										sizes='(max-width: 768px) 100vw, 1000px'
										className='object-contain'
									/>
								</div>
							</div>

							<PhotoSidebar
								isOpen={isOpen}
								photo={photo}
								commentTargetType={commentTargetType}
								onClose={onClose}
							/>
						</DialogPanel>
					</TransitionChild>
				</div>
			</Dialog>
		</Transition>
	)
}

function ViewerNavButton({ side, onClick }: { side: 'left' | 'right'; onClick: () => void }) {
	const Icon = side === 'left' ? ChevronLeft : ChevronRight

	return (
		<button
			type='button'
			onClick={onClick}
			aria-label={side === 'left' ? 'Предыдущее фото' : 'Следующее фото'}
			className={cn(
				'text-overlay-fg bg-overlay-bg/50 hover:bg-overlay-bg/90 absolute top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full backdrop-blur-sm transition-colors active:scale-95',
				side === 'left' ? 'left-2' : 'right-2'
			)}
		>
			<Icon className='h-5 w-5' />
		</button>
	)
}
