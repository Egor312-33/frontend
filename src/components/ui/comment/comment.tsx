'use client'

import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
import { EllipsisVertical, Flag, ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react'

import { cn } from '@/components/lib/utils'

import { Avatar } from '../avatar'
import { ButtonIcon } from '../buttonIcon'

interface CommentLabels {
	mine: string
	delete: string
	report: string
	reply: string
	more: string
}

interface CommentProps {
	authorName: string
	text: string
	timeAgo: string
	avatarUrl?: string
	isMine?: boolean
	onDelete?: () => void
	labels?: CommentLabels
	className?: string
}

const DEFAULT_LABELS: CommentLabels = {
	mine: 'вы',
	delete: 'Удалить',
	report: 'Пожаловаться',
	reply: 'Ответить',
	more: 'Действия'
}

const actionBtn =
	'text-foreground hover:bg-secondary flex h-8 items-center gap-1.5 rounded-full px-2 text-xs transition-colors'

const menuItemBtn =
	'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm transition-colors data-focus:bg-secondary'

export function Comment({
	authorName,
	text,
	timeAgo,
	avatarUrl,
	isMine = false,
	onDelete,
	labels = DEFAULT_LABELS,
	className
}: CommentProps) {
	return (
		<div className={cn('flex gap-3', className)}>
			<Avatar name={authorName} src={avatarUrl} />

			<div className='min-w-0 flex-1'>
				<div className='flex items-start justify-between gap-2'>
					<div className='flex min-w-0 items-baseline gap-2'>
						<span className='text-foreground truncate text-[13px] font-semibold'>{authorName}</span>
						{isMine && (
							<span className='bg-primary text-primary-foreground shrink-0 rounded-full px-1.5 py-px text-[9px] font-bold uppercase'>
								{labels.mine}
							</span>
						)}
						<span className='text-muted-foreground shrink-0 text-xs'>{timeAgo}</span>
					</div>

					<Menu as='div' className='relative -mt-1 -mr-2 shrink-0'>
						<MenuButton as={ButtonIcon} variant='ghost' size='sm' aria-label={labels.more}>
							<EllipsisVertical />
						</MenuButton>
						<MenuItems
							anchor='bottom end'
							className='border-border bg-card z-2100 w-48 rounded-xl border p-1 shadow-(--shadow-dropdown) outline-none'
						>
							{isMine && onDelete ? (
								<MenuItem>
									<button
										type='button'
										onClick={onDelete}
										className={cn(menuItemBtn, 'text-destructive')}
									>
										<Trash2 className='h-4 w-4' />
										{labels.delete}
									</button>
								</MenuItem>
							) : (
								<MenuItem>
									<button type='button' className={cn(menuItemBtn, 'text-foreground')}>
										<Flag className='h-4 w-4' />
										{labels.report}
									</button>
								</MenuItem>
							)}
						</MenuItems>
					</Menu>
				</div>

				<p className='text-foreground mt-0.5 text-sm leading-relaxed break-words whitespace-pre-wrap'>{text}</p>

				<div className='mt-1 -ml-2 flex items-center gap-1'>
					<button type='button' className={actionBtn} aria-label='Нравится'>
						<ThumbsUp className='h-4 w-4' />
					</button>
					<button type='button' className={actionBtn} aria-label='Не нравится'>
						<ThumbsDown className='h-4 w-4' />
					</button>
					<button type='button' className={cn(actionBtn, 'font-semibold')}>
						{labels.reply}
					</button>
				</div>
			</div>
		</div>
	)
}
