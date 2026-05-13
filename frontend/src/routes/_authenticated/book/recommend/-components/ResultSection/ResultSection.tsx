import { Box, Divider } from '@mui/material'
import { useTranslation } from 'react-i18next'

import BookCard from '../../../-components/BookCard'

import type { HistoryEntry } from '../../-types'

interface ResultSectionProps {
	entry: HistoryEntry
}

const ResultSection = ({ entry }: ResultSectionProps) => {
	const { t } = useTranslation()

	return (
		<Box sx={{ mb: 4 }}>
			<Box sx={{ typography: 'subtitle1', color: 'text.secondary', mb: 2 }}>
				{t('bookRecommend.promptPrefix')} <em>&quot;{entry.prompt}&quot;</em>
			</Box>
			<Box sx={{ typography: 'body1', mb: 2 }}>{entry.data.description}</Box>
			{entry.data.recommended_books.map((book, i) => (
				<BookCard key={i} book={book} />
			))}
			<Divider sx={{ mt: 2 }} />
		</Box>
	)
}

export default ResultSection
