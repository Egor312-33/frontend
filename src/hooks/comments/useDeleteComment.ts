import { useMutation } from '@apollo/client/react'
import { toast } from 'sonner'

import { type CommentTarget, commentsVariables } from './commentsKeys'
import {
	DeletePhotoCommentDocument,
	GetPhotoCommentsDocument,
	type GetPhotoCommentsQuery
} from '@/shared/gql/server/graphql'

export function useDeleteComment(target: CommentTarget) {
	const [mutate, { loading }] = useMutation(DeletePhotoCommentDocument, {
		onCompleted(data) {
			if (!data.deletePhotoComment) {
				toast.error('Комментарий не был удалён')
				return
			}
			toast.success('Комментарий удалён')
		},
		onError(error) {
			toast.error(error.message || 'Не удалось удалить комментарий')
		}
	})

	const remove = async (commentId: string) => {
		const { data } = await mutate({
			variables: { input: { commentId, targetType: target.type } },
			update(cache, { data }) {
				if (!data?.deletePhotoComment) return

				cache.updateQuery<GetPhotoCommentsQuery>(
					{ query: GetPhotoCommentsDocument, variables: commentsVariables(target) },
					existing => {
						if (!existing) return existing

						return {
							...existing,
							getPhotoComments: {
								...existing.getPhotoComments,
								comments: existing.getPhotoComments.comments.filter(comment => comment.id !== commentId)
							}
						}
					}
				)
			}
		})
	}

	return { remove, isDeleting: loading }
}
