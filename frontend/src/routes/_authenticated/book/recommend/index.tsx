import { createFileRoute } from '@tanstack/react-router'
import { Alert, Box, Button, CircularProgress, Container, TextField } from '@mui/material'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useTranslation } from 'react-i18next'

import type { FormValues, HistoryEntry } from './-types'
import { useRecommendBooks } from './-utils'
import ResultSection from './-components/ResultSection'

const BookRecommendPage = () => {
	const { t } = useTranslation()
	const [history, setHistory] = useState<HistoryEntry[]>([])
	const recommendBooks = useRecommendBooks()

	const {
		register,
		handleSubmit,
		reset,
		formState: { errors },
	} = useForm<FormValues>()

	const onSubmit = (values: FormValues) => {
		const prompt = values.prompt.trim()
		if (!prompt) return

		recommendBooks.mutate(prompt, {
			onSuccess: (data) => {
				setHistory((prev) => [{ prompt, data }, ...prev])
				reset()
			},
		})
	}

	const isLoading = recommendBooks.isPending
	const submitError = recommendBooks.error
		? recommendBooks.error.message || t('bookRecommend.errors.unexpected')
		: null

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

export const Route = createFileRoute('/_authenticated/book/recommend/')({
	component: BookRecommendPage,
})
