'use client'

import { Check, Forward, MessageCircle, ThumbsUp } from 'lucide-react'
import { useEffect, useState } from 'react'

import { cn } from '@/components/lib/utils'

import { ButtonIcon } from './buttonIcon'

const DEFAULT_LABELS = {
	like: 'Лайк',
	likeLogin: 'Войдите, чтобы лайкнуть',
	comments: 'Комментарии',
	commentsAria: 'Перейти к комментариям',
	share: 'Поделиться',
	shareCopied: 'Ссылка скопирована'
}

interface ActionsBlockProps {
	likesCount: number
	isLiked: boolean
	isAuthed: boolean
	onLike: () => void
	commentsCount?: number
	onComments?: () => void
	onShare?: () => void
	labels?: typeof DEFAULT_LABELS
}

const actionBtn = 'h-9 w-auto gap-1.5 rounded-full px-3 text-sm font-semibold tabular-nums'

export function ActionsBlock({
	likesCount,
	isLiked,
	isAuthed,
	onLike,
	commentsCount = 0,
	onComments,
	onShare,
	labels = DEFAULT_LABELS
}: ActionsBlockProps) {
	const [copied, setCopied] = useState(false)

	useEffect(() => {
		if (!copied) return
		const t = setTimeout(() => setCopied(false), 1500)
		return () => clearTimeout(t)
	}, [copied])

	const handleShare = () => {
		if (onShare) return onShare()
		void navigator.clipboard?.writeText(window.location.href).then(() => setCopied(true))
	}

	return (
		<div className='flex items-center gap-1'>
			<ButtonIcon
				variant='ghost'
				className={cn(actionBtn, isLiked && 'text-primary')}
				onClick={isAuthed ? onLike : undefined}
				disabled={!isAuthed}
				aria-label={labels.like}
				aria-pressed={isLiked}
				title={isAuthed ? undefined : labels.likeLogin}
			>
				<ThumbsUp className={cn(isLiked && 'fill-current')} />
				{likesCount}
			</ButtonIcon>

			<ButtonIcon
				variant='ghost'
				className={actionBtn}
				onClick={onComments}
				aria-label={labels.commentsAria}
				title={labels.comments}
			>
				<MessageCircle />
				{commentsCount}
			</ButtonIcon>

			<ButtonIcon
				variant='ghost'
				className={cn(actionBtn, copied && 'text-primary')}
				onClick={handleShare}
				aria-label={labels.share}
				title={copied ? labels.shareCopied : labels.share}
			>
				{copied ? <Check /> : <Forward />}
			</ButtonIcon>
		</div>
	)
}
