import MenuBookIcon from '@mui/icons-material/MenuBook'
import {
	Alert,
	Box,
	Button,
	Card,
	CardContent,
	Chip,
	CircularProgress,
	Container,
	Divider,
	TextField,
} from '@mui/material'
import { useQueryClient } from '@tanstack/react-query'
import axios from 'axios'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import http from '../utils/http'

export interface RecommendedBook {
	title: string
	author: string
	genre: string
	summary: string
	reason: string
}

export interface RecommendResponse {
	description: string
	recommended_books: RecommendedBook[]
}

interface HistoryEntry {
	prompt: string
	data: RecommendResponse
}

interface FormValues {
	prompt: string
}

const fetchRecommendations = async (prompt: string): Promise<RecommendResponse> => {
	try {
		const response = await http.get<RecommendResponse>('/api/v1/book/recommendations', {
			params: { prompt },
		})
		return response.data
	} catch (error) {
		if (axios.isAxiosError(error) && error.response) {
			throw new Error(`Request failed: ${error.response.status} ${error.response.statusText}`)
		}
		throw error
	}
}

const BookCard = ({ book }: { book: RecommendedBook }) => {
	const { t } = useTranslation()

	return (
		<Card variant="outlined" sx={{ mb: 2 }}>
			<CardContent>
				<Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
					<MenuBookIcon color="primary" />
					<Box sx={{ typography: 'h6', component: 'span' }}>{book.title}</Box>
					<Chip label={book.genre} size="small" color="secondary" />
				</Box>
				<Box sx={{ typography: 'subtitle2', color: 'text.secondary', mb: 1 }}>
					{t('bookRecommend.authorPrefix')} {book.author}
				</Box>
				<Box sx={{ typography: 'body2', mb: 1 }}>{book.summary}</Box>
				<Box sx={{ typography: 'body2', color: 'primary.main' }}>
					<strong>{t('bookRecommend.reasonPrefix')}</strong> {book.reason}
				</Box>
			</CardContent>
		</Card>
	)
}

const ResultSection = ({ entry }: { entry: HistoryEntry }) => {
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

const BookRecommendPage = () => {
	const { t } = useTranslation()
	const queryClient = useQueryClient()
	const [history, setHistory] = useState<HistoryEntry[]>([])
	const [isLoading, setIsLoading] = useState(false)
	const [submitError, setSubmitError] = useState<string | null>(null)

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<FormValues>()

	const onSubmit = async (values: FormValues) => {
		const prompt = values.prompt.trim()
		if (!prompt) return

		setIsLoading(true)
		setSubmitError(null)

		try {
			const data = await queryClient.fetchQuery<RecommendResponse>({
				queryKey: ['book-recommend', prompt],
				queryFn: () => fetchRecommendations(prompt),
				staleTime: Infinity,
				retry: false,
			})
			setHistory((prev) => [{ prompt, data }, ...prev])
			reset()
		} catch (err) {
			setSubmitError(err instanceof Error ? err.message : t('bookRecommend.errors.unexpected'))
		} finally {
			setIsLoading(false)
		}
	}

	return (
		<Container maxWidth="md" sx={{ py: 6 }}>
			<Box sx={{ typography: 'h4', fontWeight: 700, mb: 2 }}>{t('bookRecommend.title')}</Box>
			<Box sx={{ typography: 'body1', color: 'text.secondary', mb: 4 }}>
				{t('bookRecommend.description')}
			</Box>

			<Box
				component="form"
				onSubmit={handleSubmit(onSubmit)}
				sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', mb: 4 }}
			>
				<TextField
					{...register('prompt', { required: t('bookRecommend.promptRequired') })}
					label={t('bookRecommend.promptLabel')}
					placeholder={t('bookRecommend.promptPlaceholder')}
					fullWidth
					multiline
					minRows={2}
					disabled={isLoading}
					error={!!errors.prompt}
					helperText={errors.prompt?.message}
				/>
				<Button
					type="submit"
					variant="contained"
					size="large"
					disabled={isLoading}
					sx={{ minWidth: 120, height: 56 }}
					startIcon={isLoading ? <CircularProgress size={18} color="inherit" /> : undefined}
				>
					{isLoading ? t('bookRecommend.loadingButton') : t('bookRecommend.submitButton')}
				</Button>
			</Box>

			{submitError && (
				<Alert severity="error" sx={{ mb: 4 }}>
					{submitError}
				</Alert>
			)}

			{history.map((entry, i) => (
				<ResultSection key={i} entry={entry} />
			))}
		</Container>
	)
}

export default BookRecommendPage
