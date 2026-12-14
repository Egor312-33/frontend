import type { CommentTargetType } from '@/shared/gql/server/graphql'

export type CommentTarget = { type: CommentTargetType; photoId: string }

export const COMMENTS_PAGE_SIZE = 10

export function commentsVariables({ type, photoId }: CommentTarget) {
	return { input: { targetType: type, photoId, pageSize: COMMENTS_PAGE_SIZE } }
}
