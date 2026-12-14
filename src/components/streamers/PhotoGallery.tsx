'use client'

import { ArrowLeft, Expand, FolderClosed, Images } from 'lucide-react'
import Image from 'next/image'
import { useMemo, useState } from 'react'

import { Button } from '@/components/ui/button'
import { PhotoViewerModal, type ViewerPhoto } from '@/components/ui/modal/photoViewerModal'

import type { GetStreamerPhotosQuery } from '@/shared/gql/cms/graphql'
import { CommentTargetType } from '@/shared/gql/server/graphql'
import { getMediaCMS } from '@/utils/get-media-source'

const COMMENT_TARGET_TYPE = CommentTargetType.CmsStreamerPhoto

type AlbumsDocs = NonNullable<GetStreamerPhotosQuery['albums']>['docs']
type LoosePhoto = NonNullable<NonNullable<GetStreamerPhotosQuery['photoLinks']>['docs'][number]['photo']>
type AlbumPhotoDoc = NonNullable<NonNullable<AlbumsDocs[number]['photos']>['docs'][number]>

type PhotoVM = ViewerPhoto
type AlbumVM = {
	id: number
	title: string
	description?: string | null
	coverRawUrl: string | null
	coverAlt: string
	photos: PhotoVM[]
}

interface PhotoGalleryProps {
	albums: AlbumsDocs
	loosePhotos: LoosePhoto[]
}

export function PhotoGallery({ albums: albumDocs, loosePhotos }: PhotoGalleryProps) {
	const [selectedAlbumId, setSelectedAlbumId] = useState<number | null>(null)
	const [viewer, setViewer] = useState<{ photos: PhotoVM[]; index: number } | null>(null)

	const albums = useMemo<AlbumVM[]>(
		() =>
			albumDocs.map(album => {
				const photos = (album.photos?.docs ?? [])
					.map(toPhotoVMFromAlbum)
					.filter((p): p is PhotoVM => p !== null)
				const coverRawUrl = album.cover?.url ?? photos[0]?.url ?? null

				return {
					id: album.id,
					title: album.title,
					description: album.description,
					coverRawUrl,
					coverAlt: album.cover?.alt || album.title,
					photos
				}
			}),
		[albumDocs]
	)

	const loose = useMemo<PhotoVM[]>(
		() => loosePhotos.map(toPhotoVMFromPhoto).filter((p): p is PhotoVM => p !== null),
		[loosePhotos]
	)

	const selectedAlbum = selectedAlbumId === null ? null : (albums.find(a => a.id === selectedAlbumId) ?? null)
	const isEmpty = albums.length === 0 && loose.length === 0

	if (isEmpty) {
		return <EmptyPhotos />
	}

	if (selectedAlbum) {
		return (
			<section className='w-full'>
				<div className='mb-6 flex flex-wrap items-center justify-between gap-3'>
					<Button
						variant='ghost'
						size='sm'
						startIcon={<ArrowLeft className='h-4 w-4' />}
						onClick={() => setSelectedAlbumId(null)}
					>
						Все альбомы
					</Button>
					<span className='text-muted-foreground text-xs tabular-nums'>
						{selectedAlbum.photos.length} фото
					</span>
				</div>

				<header className='mb-6'>
					<h2 className='text-xl font-black tracking-tight sm:text-2xl'>{selectedAlbum.title}</h2>
					{selectedAlbum.description && (
						<p className='text-muted-foreground mt-1 max-w-2xl text-sm leading-relaxed'>
							{selectedAlbum.description}
						</p>
					)}
				</header>

				<PhotosGrid
					photos={selectedAlbum.photos}
					onOpen={index => setViewer({ photos: selectedAlbum.photos, index })}
				/>

				{viewer && (
					<PhotoViewerModal
						isOpen
						photos={viewer.photos}
						index={viewer.index}
						commentTargetType={COMMENT_TARGET_TYPE}
						onClose={() => setViewer(null)}
						onNavigate={index => setViewer(v => (v ? { ...v, index } : v))}
					/>
				)}
			</section>
		)
	}

	return (
		<section className='w-full'>
			{albums.length > 0 && (
				<div className='mb-12'>
					<SectionHeader icon={FolderClosed} title='Альбомы' count={albums.length} />
					<div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3'>
						{albums.map(album => (
							<button
								key={album.id}
								type='button'
								onClick={() => setSelectedAlbumId(album.id)}
								className='group border-border/50 from-card/80 to-card/40 hover:border-primary/40 relative overflow-hidden rounded-2xl border bg-gradient-to-br text-left transition-all duration-300 hover:shadow-[var(--shadow-primary-sm)]'
							>
								<div className='border-border/40 relative aspect-[4/3] overflow-hidden border-b'>
									{album.coverRawUrl ? (
										<Image
											src={getMediaCMS(album.coverRawUrl)}
											alt={album.coverAlt}
											fill
											sizes='(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw'
											className='object-cover transition-transform duration-500 group-hover:scale-105'
										/>
									) : (
										<div className='bg-muted/30 flex h-full items-center justify-center'>
											<Images className='text-muted-foreground/40 h-10 w-10' />
										</div>
									)}
									<div
										className='from-overlay-bg/70 pointer-events-none absolute inset-0 bg-linear-to-t via-transparent to-transparent'
										aria-hidden
									/>
									<span className='bg-overlay-bg/60 text-overlay-fg absolute right-3 bottom-3 rounded-lg px-2 py-1 text-[11px] font-bold tabular-nums backdrop-blur-sm'>
										{album.photos.length} фото
									</span>
								</div>

								<div className='px-4 py-3'>
									<p className='text-foreground group-hover:text-primary truncate text-sm font-bold transition-colors'>
										{album.title}
									</p>
									{album.description && (
										<p className='text-muted-foreground mt-0.5 truncate text-xs'>
											{album.description}
										</p>
									)}
								</div>
							</button>
						))}
					</div>
				</div>
			)}

			{loose.length > 0 && (
				<div>
					<SectionHeader icon={Images} title='Просто фото' count={loose.length} />
					<PhotosGrid photos={loose} onOpen={index => setViewer({ photos: loose, index })} />
				</div>
			)}
			{viewer && (
				<PhotoViewerModal
					isOpen
					photos={viewer.photos}
					index={viewer.index}
					commentTargetType={COMMENT_TARGET_TYPE}
					onClose={() => setViewer(null)}
					onNavigate={index => setViewer(v => (v ? { ...v, index } : v))}
				/>
			)}
		</section>
	)
}

function toPhotoVMFromAlbum(item: AlbumPhotoDoc): PhotoVM | null {
	return toPhotoVMFromPhoto(item.photo)
}

function toPhotoVMFromPhoto(photo: LoosePhoto | null | undefined): PhotoVM | null {
	if (!photo) return null

	const rawUrl = photo.image?.url
	if (!rawUrl) return null

	return {
		id: photo.id,
		url: rawUrl,
		alt: photo.image?.alt || photo.caption || 'Фото',
		caption: photo.caption
	}
}

function SectionHeader({ icon: Icon, title, count }: { icon: typeof Images; title: string; count: number }) {
	return (
		<div className='mb-4 flex items-center gap-3'>
			<span className='border-primary/30 bg-primary/10 text-primary flex h-10 w-10 items-center justify-center rounded-xl border'>
				<Icon className='h-4.5 w-4.5' />
			</span>
			<h2 className='text-xl font-black tracking-tight sm:text-2xl'>{title}</h2>
			<span className='bg-muted/60 text-muted-foreground rounded-full px-2 py-0.5 text-xs font-bold tabular-nums'>
				{count}
			</span>
		</div>
	)
}

function PhotosGrid({ photos, onOpen }: { photos: PhotoVM[]; onOpen: (index: number) => void }) {
	return (
		<div className='grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4'>
			{photos.map((photo, index) => (
				<button
					key={photo.id}
					type='button'
					onClick={() => onOpen(index)}
					className='group border-border/50 hover:border-primary/50 relative aspect-square overflow-hidden rounded-xl border transition-all duration-300'
				>
					<Image
						src={getMediaCMS(photo.url)}
						alt={photo.alt}
						fill
						sizes='(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw'
						className='object-cover transition-transform duration-500 group-hover:scale-105'
					/>
					<span className='bg-overlay-bg/0 group-hover:bg-overlay-bg/40 absolute inset-0 flex items-center justify-center transition-colors duration-300'>
						<Expand className='text-overlay-fg h-6 w-6 scale-50 opacity-0 transition-all duration-300 group-hover:scale-100 group-hover:opacity-100' />
					</span>
				</button>
			))}
		</div>
	)
}

function EmptyPhotos() {
	return (
		<div className='border-border/50 bg-card/30 flex flex-col items-center gap-3 rounded-2xl border border-dashed p-12 text-center'>
			<div className='border-border/50 bg-muted/30 text-muted-foreground flex h-12 w-12 items-center justify-center rounded-xl border'>
				<Images className='h-5 w-5' />
			</div>
			<div>
				<p className='text-foreground text-sm font-semibold'>Фотографий пока нет</p>
				<p className='text-muted-foreground mt-1 text-xs'>Загрузите их в CMS — они появятся здесь</p>
			</div>
		</div>
	)
}
