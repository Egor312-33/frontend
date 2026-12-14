import { formatDateCore } from './format-date-core'

const RU_MONTHS = [
	'января',
	'февраля',
	'марта',
	'апреля',
	'мая',
	'июня',
	'июля',
	'августа',
	'сентября',
	'октября',
	'ноября',
	'декабря'
]

export function formatDateClient(date: string | Date, includeTime = false): string {
	return formatDateCore(date, RU_MONTHS, includeTime)
}