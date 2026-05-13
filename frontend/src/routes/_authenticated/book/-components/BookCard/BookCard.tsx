import MenuBookIcon from '@mui/icons-material/MenuBook'
import { Box, Card, CardContent, Chip } from '@mui/material'
import { useTranslation } from 'react-i18next'

import type { Book, RecommendBook } from '../../../../../types/book'

interface BookCardProps {
	book: Book | RecommendBook
}

const BookCard = ({ book }: BookCardProps) => {
	const { t } = useTranslation()

	return (
		<Card variant="outlined" sx={{ height: '100%' }}>
			<CardContent>
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
					<MenuBookIcon color="primary" />
					<Box sx={{ typography: 'h6', component: 'span' }}>{book.title}</Box>
					<Chip
						label={book.categories.map((category) => category.name).join(', ')}
						size="small"
						color="secondary"
					/>
				</Box>
				<Box sx={{ typography: 'subtitle2', color: 'text.secondary', mb: 1 }}>
					{t('bookRecommend.authorPrefix')} {book.authors.map((author) => author.name).join(', ')}{' '}
					{book.authors.length > 1 && 'and'}
				</Box>
				<Box sx={{ typography: 'body2', mb: 1 }}>{book.description}</Box>
				{'reason' in book && (
					<Box sx={{ typography: 'body2', color: 'primary.main' }}>
						<strong>{t('bookRecommend.reasonPrefix')}</strong> {book.reason}
					</Box>
				)}
			</CardContent>
		</Card>
	)
}

export default BookCard
