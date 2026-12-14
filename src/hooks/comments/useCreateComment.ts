import { useMutation } from '@apollo/client/react'
import { toast } from 'sonner'

import { type CommentTarget, commentsVariables } from './commentsKeys'
import {
	CreatePhotoCommentDocument,
	GetPhotoCommentsDocument,
	type GetPhotoCommentsQuery
} from '@/shared/gql/server/graphql'

export function useCreateComment(target: CommentTarget) {
	const [mutate, { loading }] = useMutation(CreatePhotoCommentDocument, {
		onCompleted(data) {
			if (!data.createPhotoComment) {
				toast.error('Комментарий не был создан')
				return
			}
			toast.success('Комментарий добавлен')
		},
		onError(error) {
			console.error('CREATE COMMENT ERROR:', error)
			console.error('GRAPHQL ERRORS:', 'graphQLErrors' in error ? error.graphQLErrors : [])
			console.error('NETWORK ERROR:', 'networkError' in error ? error.networkError : null)

			toast.error(error.message || 'Не удалось добавить комментарий')
		}
	})

	const create = async (text: string) => {
		console.log('target', target)
		const { data } = await mutate({
			variables: { input: { targetType: target.type, photoId: target.photoId, text } },
			update(cache, { data }) {
				const created = data?.createPhotoComment
				if (!created) return

				cache.updateQuery<GetPhotoCommentsQuery>(
					{ query: GetPhotoCommentsDocument, variables: commentsVariables(target) },
					existing => {
						if (!existing) return existing

						const list = existing.getPhotoComments
						if (list.comments.some(comment => comment.id === created.id)) return existing

						return {
							...existing,
							getPhotoComments: { ...list, comments: [created, ...list.comments] }
						}
					}
				)
			}
		})

		if (!data?.createPhotoComment) throw new Error('Комментарий не был создан')
	}

	return { create, isCreating: loading }
}
