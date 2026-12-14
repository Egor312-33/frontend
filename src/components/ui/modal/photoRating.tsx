'use client'

import { useMutation, useQuery } from '@apollo/client/react'
import { useState } from 'react'

import { FlameRating } from '../rating/flameRating'

import { GetPhotoRatingDocument, type GetPhotoRatingQuery, SetPhotoRatingDocument } from '@/shared/gql/server/graphql'

interface PhotoRatingProps {
	photoId: string
	isOpen: boolean
	isAuthed: boolean
}

export function PhotoRating({ photoId, isOpen, isAuthed }: PhotoRatingProps) {
	const [isRatingOpen, setIsRatingOpen] = useState(false)

	const ratingQuery = useQuery(GetPhotoRatingDocument, {
		variables: { photoId },
		skip: !isOpen,
		fetchPolicy: 'cache-first',
		errorPolicy: 'ignore'
	})

	const [setRatingMutation] = useMutation(SetPhotoRatingDocument)

	const ratingData = ratingQuery.data?.getPhotoRating ?? null

	const handleRate = (value: number) => {
		setIsRatingOpen(false)

		void setRatingMutation({
			variables: { input: { photoId, rating: value } },
			update(cache, { data }) {
				const result = data?.setPhotoRating
				if (!result) return

				cache.updateQuery<GetPhotoRatingQuery>(
					{ query: GetPhotoRatingDocument, variables: { photoId } },
					existing => {
						if (!existing) return existing

						return {
							getPhotoRating: {
								...existing.getPhotoRating,
								ratingAvg: result.ratingAvg,
								ratingCount: result.ratingCount,
								myRating: result.myRating
							}
						}
					}
				)
			}
		}).catch(console.error)
	}

	return (
		<FlameRating
			avg={ratingData?.ratingAvg ?? 0}
			count={ratingData?.ratingCount ?? 0}
			myRating={ratingData?.myRating ?? null}
			isAuthed={isAuthed}
			isLoading={ratingQuery.loading}
			isOpen={isRatingOpen}
			onToggle={() => setIsRatingOpen(v => !v)}
			onRate={handleRate}
		/>
	)
}
