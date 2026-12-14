'use client'

import { Input } from '@headlessui/react'
import { zodResolver } from '@hookform/resolvers/zod'
import { Send } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { z } from 'zod'

import { Button } from '../button'
import { ButtonIcon } from '../buttonIcon'

export const COMMENT_MAX_LENGTH = 1000

const schema = z.object({
	text: z.string().trim().min(1).max(COMMENT_MAX_LENGTH)
})

type FormValues = z.infer<typeof schema>

const DEFAULT_LABELS = {
	loginHint: 'Войдите, чтобы комментировать',
	login: 'Войти',
	placeholder: 'Написать комментарий…',
	send: 'Отправить'
}

interface CommentInputProps {
	isAuthed: boolean
	onSubmit: (text: string) => Promise<void>
	loginHref?: string
	labels?: typeof DEFAULT_LABELS
}

export function CommentInput({
	isAuthed,
	onSubmit,
	loginHref = '/auth/login/otp',
	labels = DEFAULT_LABELS
}: CommentInputProps) {
	const {
		register,
		handleSubmit,
		reset,
		watch,
		formState: { isSubmitting }
	} = useForm<FormValues>({
		resolver: zodResolver(schema),
		defaultValues: { text: '' }
	})

	const hasText = watch('text').trim().length > 0

	const submit = handleSubmit(async ({ text }) => {
		try {
			await onSubmit(text)
			reset()
		} catch {}
	})

	if (!isAuthed) {
		return (
			<div className='border-border flex items-center justify-between gap-3 border-t px-5 py-3'>
				<span className='text-muted-foreground text-xs'>{labels.loginHint}</span>
				<Button href={loginHref} variant='outline' size='sm'>
					{labels.login}
				</Button>
			</div>
		)
	}

	return (
		<form onSubmit={submit} className='border-border flex items-center gap-2 border-t px-5 py-3'>
			<div className='min-w-0 flex-1'>
				<Input
					{...register('text')}
					placeholder={labels.placeholder}
					maxLength={COMMENT_MAX_LENGTH}
					className='border-border bg-input text-foreground placeholder:text-muted-foreground focus:border-primary focus:ring-ring/40 h-11 w-full rounded-xl border px-4 text-sm transition-all outline-none focus:ring-2'
				/>
			</div>
			<ButtonIcon
				type='submit'
				aria-label={labels.send}
				className='h-11 w-11 shrink-0 shadow-(--shadow-primary-sm)'
				loading={isSubmitting}
				disabled={!hasText}
			>
				<Send />
			</ButtonIcon>
		</form>
	)
}
