'use client'

import { useFormatter } from 'next-intl'

export function useRelativeTime() {
	const format = useFormatter()

	return (date: Date | string | number) => format.relativeTime(new Date(date), Date.now())
}
