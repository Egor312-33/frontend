import type { ReactNode } from 'react'

import { Comment } from './comment'

export interface CommentListItem {
	id: string
	authorName: string
	text: string
	timeAgo: string
	avatarUrl?: string
	isMine?: boolean
}

const DEFAULT_LABELS = {
	title: 'Комментарии',
	empty: 'Пока нет комментариев — будьте первым!',
	loginHint: 'Войдите, чтобы комментировать'
}

interface CommentListProps {
	items: CommentListItem[]
	isLoading: boolean
	isAuthed: boolean
	onDelete?: (commentId: string) => void
	footer?: ReactNode
	labels?: typeof DEFAULT_LABELS
}

export function CommentList({
	items,
	isLoading,
	isAuthed,
	onDelete,
	footer,
	labels = DEFAULT_LABELS
}: CommentListProps) {
	return (
		<div>
			<h4 className='text-foreground mb-4 flex items-baseline gap-2 text-base font-bold'>
				{labels.title}
				<span className='text-muted-foreground text-sm font-normal tabular-nums'>{items.length}</span>
			</h4>

			{isLoading && (
				<div className='space-y-5'>
					{[0, 1].map(i => (
						<div key={i} className='flex animate-pulse gap-3'>
							<div className='bg-muted h-10 w-10 shrink-0 rounded-full' />
							<div className='flex-1 space-y-2 pt-1'>
								<div className='bg-muted h-3 w-1/3 rounded' />
								<div className='bg-muted h-3 w-3/4 rounded' />
							</div>
						</div>
					))}
				</div>
			)}

			{!isLoading && items.length === 0 && <p className='text-muted-foreground text-sm'>{labels.empty}</p>}

			<div className='space-y-5'>
				{items.map(item => (
					<Comment
						key={item.id}
						authorName={item.authorName}
						text={item.text}
						timeAgo={item.timeAgo}
						avatarUrl={item.avatarUrl}
						isMine={item.isMine}
						onDelete={item.isMine && onDelete ? () => onDelete(item.id) : undefined}
					/>
				))}
			</div>

			{footer}

			{!isAuthed && items.length > 0 && (
				<p className='text-muted-foreground mt-4 text-center text-xs'>{labels.loginHint}</p>
			)}
		</div>
	)
}
