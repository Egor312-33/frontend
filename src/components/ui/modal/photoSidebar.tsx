'use client'

import { NetworkStatus } from '@apollo/client'
import { useMutation, useQuery } from '@apollo/client/react'
import { useEffect, useRef, useState } from 'react'
import { useInView } from 'react-intersection-observer'

import { type CommentTarget, commentsVariables } from '@/hooks/comments/commentsKeys'
import { useCreateComment } from '@/hooks/comments/useCreateComment'
import { useDeleteComment } from '@/hooks/comments/useDeleteComment'
import { useCurrent } from '@/hooks/useCurrent'

import { ActionsBlock } from '../actionsBlock'
import { ButtonIcon } from '../buttonIcon'
import { CommentInput } from '../comment/CommentInput'
import { CommentList } from '../comment/CommentList'
import { Loading } from '../loading'

import { ConfirmModal } from './confirmModal'
import { PhotoRating } from './photoRating'
import type { ViewerPhoto } from './photoViewerModal'
import {
	type CommentTargetType,
	GetPhotoCommentsDocument,
	GetPhotoLikesDocument,
	type GetPhotoLikesQuery,
	SetPhotoLikeDocument
} from '@/shared/gql/server/graphql'
import { getMediaSource } from '@/utils/get-media-source'
import { useRelativeTime } from '@/utils/use-relative-time'

interface PhotoSidebarProps {
	isOpen: boolean
	photo: ViewerPhoto
	commentTargetType: CommentTargetType
	onClose: () => void
}

export function PhotoSidebar({ isOpen, photo, commentTargetType, onClose }: PhotoSidebarProps) {
	const [commentIdToDelete, setCommentIdToDelete] = useState<string | null>(null)
	const isLoadingMoreRef = useRef(false)

	const { user } = useCurrent()
	const isAuthed = Boolean(user)

	const commentTarget: CommentTarget = { type: commentTargetType, photoId: photo.id }

	const likesQuery = useQuery(GetPhotoLikesDocument, {
		variables: { photoId: photo.id },
		skip: !isOpen,
		fetchPolicy: 'cache-first'
	})

	const commentsQuery = useQuery(GetPhotoCommentsDocument, {
		variables: commentsVariables(commentTarget),
		skip: !isOpen,
		fetchPolicy: 'cache-first',
		notifyOnNetworkStatusChange: true
	})

	const [setLikeMutation] = useMutation(SetPhotoLikeDocument)
	const { create: createComment } = useCreateComment(commentTarget)
	const { remove: deleteComment, isDeleting: isDeletingComment } = useDeleteComment(commentTarget)

	const likesData = likesQuery.data?.getPhotoLikes ?? null
	const commentsData = commentsQuery.data?.getPhotoComments ?? null

	const isLiked = likesData?.myLiked ?? false
	const likesCount = likesData?.likesCount ?? 0

	const comments = commentsData?.comments ?? []
	const nextPageToken = commentsData?.nextPageToken ?? ''
	const hasMoreComments = nextPageToken.length > 0

	const isLoadingMoreComments = commentsQuery.networkStatus === NetworkStatus.fetchMore

	const relativeTime = useRelativeTime()

	const commentItems = comments.map(item => ({
		id: item.id,
		authorName: item.author?.displayName ?? item.author?.userName ?? `Пользователь #${item.author?.id ?? '?'}`,
		text: item.text,
		timeAgo: relativeTime(item.createdAt),
		avatarUrl: item.author?.avatar ? getMediaSource(item.author.avatar) : undefined,
		isMine: item.isMine
	}))

	const { ref: commentsSentinelRef, inView: commentsSentinelInView } = useInView({ rootMargin: '200px 0px' })

	const loadMoreComments = () => {
		if (!nextPageToken || isLoadingMoreRef.current) return

		const pageToken = nextPageToken

		isLoadingMoreRef.current = true

		commentsQuery
			.fetchMore({
				variables: { input: { ...commentsVariables(commentTarget).input, pageToken } },
				updateQuery: (prev, { fetchMoreResult }) => {
					if (!fetchMoreResult) return prev

					const prevPage = prev.getPhotoComments
					const nextPage = fetchMoreResult.getPhotoComments
					const seen = new Set(prevPage.comments.map(c => c.id))
					const fresh = nextPage.comments.filter(c => !seen.has(c.id))

					return {
						getPhotoComments: {
							...prevPage,
							comments: [...prevPage.comments, ...fresh],
							nextPageToken: nextPage.nextPageToken
						}
					}
				}
			})
			.catch(console.error)
			.finally(() => {
				isLoadingMoreRef.current = false
			})
	}

	useEffect(() => {
		if (!isOpen || !commentsSentinelInView || !hasMoreComments || commentsQuery.loading) return
		loadMoreComments()
	}, [isOpen, commentsSentinelInView, hasMoreComments, commentsQuery.loading, photo.id])

	const handleLike = () => {
		const next = !isLiked
		const photoId = photo.id

		void setLikeMutation({
			variables: { input: { photoId, isLiked: next } },
			update(cache, { data }) {
				const result = data?.setPhotoLike
				if (!result) return

				cache.updateQuery<GetPhotoLikesQuery>(
					{ query: GetPhotoLikesDocument, variables: { photoId } },
					existing => {
						if (!existing) return existing

						return {
							getPhotoLikes: {
								...existing.getPhotoLikes,
								likesCount: result.likesCount,
								myLiked: result.myLiked
							}
						}
					}
				)
			}
		}).catch(console.error)
	}

	return (
		<>
			<aside className='border-border/20 flex h-[46%] w-full shrink-0 flex-col border-t md:h-full md:w-[360px] md:border-t-0 md:border-l'>
				<div className='border-border/20 flex items-start justify-between gap-3 border-b px-5 py-4'>
					<p className='text-foreground line-clamp-2 text-sm leading-snug font-semibold'>
						{photo.caption ?? photo.alt}
					</p>
					<ButtonIcon
						variant='x'
						size='sm'
						onClick={onClose}
						aria-label='Закрыть просмотр'
						className='hidden shrink-0 md:inline-flex'
					/>
				</div>

				<div className='nice-scrollbar min-h-0 flex-1 space-y-5 overflow-y-auto px-5 py-4'>
					<PhotoRating key={photo.id} photoId={photo.id} isOpen={isOpen} isAuthed={isAuthed} />

					<ActionsBlock
						likesCount={likesCount}
						isLiked={isLiked}
						isAuthed={isAuthed}
						onLike={handleLike}
						commentsCount={commentItems.length}
					/>

					<CommentList
						items={commentItems}
						isLoading={commentsQuery.loading}
						isAuthed={isAuthed}
						onDelete={setCommentIdToDelete}
						footer={
							<>
								<div ref={commentsSentinelRef} aria-hidden className='h-px' />
								{isLoadingMoreComments && <Loading />}
							</>
						}
					/>
				</div>

				<CommentInput isAuthed={isAuthed} onSubmit={createComment} />
			</aside>

			<ConfirmModal
				isOpen={commentIdToDelete !== null}
				onClose={() => setCommentIdToDelete(null)}
				onConfirm={async () => {
					if (!commentIdToDelete) return

					try {
						await deleteComment(commentIdToDelete)
						setCommentIdToDelete(null)
					} catch {}
				}}
				title='Удалить комментарий?'
				message='Комментарий будет удалён без возможности восстановления.'
				confirmText='Удалить'
				cancelText='Отмена'
				isLoading={isDeletingComment}
				variant='danger'
			/>
		</>
	)
}
