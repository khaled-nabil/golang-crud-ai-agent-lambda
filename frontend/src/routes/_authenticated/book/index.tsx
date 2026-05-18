import { createFileRoute } from '@tanstack/react-router'
import { z } from 'zod'
import {
	InputBase,
	Container,
	IconButton,
	CircularProgress,
	Paper,
	Box,
	Alert,
	Grid,
} from '@mui/material'
import { useForm } from '@tanstack/react-form'
import { useTranslation } from 'react-i18next'
import SearchIcon from '@mui/icons-material/Search'

import type { Book } from '../../../types/book'
import http from '../../../utils/http'
import { useMutation } from '@tanstack/react-query'
import BookCard from './-components/BookCard'
import axios from 'axios'

const BookPage = () => {
	const { t } = useTranslation()
	const searchBooks = useMutation<Book[], Error, string>({
		mutationFn: async (query: string) => {
			try {
				const { data } = await http.get<Book[]>(`/api/v1/book/search?query=${query}`)
				return data
			} catch (err) {
				if (axios.isAxiosError(err) && err.response) {
					throw new Error(`Request failed: ${err.response.status} ${err.response.statusText}`)
				}
				throw err
			}
		},
	})

	const { handleSubmit, Field, Subscribe } = useForm({
		defaultValues: {
			query: '',
		},
		validators: {
			onSubmit: z.object({
				query: z.string().min(5, t('book.query.error')),
			}),
		},
		onSubmit: async (values) => {
			await searchBooks.mutateAsync(values.value.query)
		},
	})

	return (
		<>
			<Container maxWidth="md" sx={{ py: 6 }}>
				<Paper
					component="form"
					onSubmit={(e: React.SubmitEvent<HTMLFormElement>) => {
						e.preventDefault()
						handleSubmit()
					}}
					sx={{ p: '2px 4px', display: 'flex', alignItems: 'center' }}
				>
					<Field name="query">
						{(field) => (
							<InputBase
								placeholder={t('book.queryPlaceholder')}
								value={field.state.value}
								onBlur={field.handleBlur}
								onChange={(e) => field.handleChange(e.target.value)}
								fullWidth
							/>
						)}
					</Field>

					<Subscribe
						selector={(state) => [state.canSubmit, state.isSubmitting]}
						children={([canSubmit, isSubmitting]) => (
							<IconButton type="submit" disabled={!canSubmit}>
								{isSubmitting ? <CircularProgress size={18} color="inherit" /> : <SearchIcon />}
							</IconButton>
						)}
					/>
				</Paper>

				{searchBooks.isPending && (
					<Box>
						<CircularProgress />
					</Box>
				)}
				{searchBooks.isError && (
					<Alert variant="filled" severity="error">
						{searchBooks.error.message}
					</Alert>
				)}
			</Container>
			<Container maxWidth="lg">
				<Grid container spacing={2}>
					{searchBooks.isSuccess &&
						searchBooks.data.map((book) => (
							<Grid key={book.id} size={{ xs: 12, sm: 6, md: 4 }}>
								<BookCard book={book} />
							</Grid>
						))}
				</Grid>
			</Container>
		</>
	)
}

export const Route = createFileRoute('/_authenticated/book/')({
	component: BookPage,
})
