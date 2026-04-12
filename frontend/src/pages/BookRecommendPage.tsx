import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useQueryClient } from '@tanstack/react-query'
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
  Typography,
} from '@mui/material'
import MenuBookIcon from '@mui/icons-material/MenuBook'

const SERVER = import.meta.env.VITE_SERVER as string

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

async function fetchRecommendations(prompt: string): Promise<RecommendResponse> {
  const url = new URL(`${SERVER}/api/v1/book/recommendations`)
  url.searchParams.set('prompt', prompt)
  const res = await fetch(url.toString())
  if (!res.ok) {
    throw new Error(`Request failed: ${res.status} ${res.statusText}`)
  }
  return res.json() as Promise<RecommendResponse>
}

function BookCard({ book }: { book: RecommendedBook }) {
  return (
    <Card variant="outlined" sx={{ mb: 2 }}>
      <CardContent>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
          <MenuBookIcon color="primary" />
          <Typography variant="h6" component="span">
            {book.title}
          </Typography>
          <Chip label={book.genre} size="small" color="secondary" />
        </Box>
        <Typography variant="subtitle2" color="text.secondary" gutterBottom>
          by {book.author}
        </Typography>
        <Typography variant="body2" sx={{ mb: 1 }}>
          {book.summary}
        </Typography>
        <Typography variant="body2" color="primary.main">
          <strong>Why this book:</strong> {book.reason}
        </Typography>
      </CardContent>
    </Card>
  )
}

function ResultSection({ entry }: { entry: HistoryEntry }) {
  return (
    <Box sx={{ mb: 4 }}>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Prompt: <em>&quot;{entry.prompt}&quot;</em>
      </Typography>
      <Typography variant="body1" sx={{ mb: 2 }}>
        {entry.data.description}
      </Typography>
      {entry.data.recommended_books.map((book, i) => (
        <BookCard key={i} book={book} />
      ))}
      <Divider sx={{ mt: 2 }} />
    </Box>
  )
}

export default function BookRecommendPage() {
  const queryClient = useQueryClient()
  const [history, setHistory] = useState<HistoryEntry[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>()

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
      setSubmitError(err instanceof Error ? err.message : 'An unexpected error occurred.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Typography variant="h4" fontWeight={700} gutterBottom>
        Request a book
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Describe what kind of book you&apos;re looking for and we&apos;ll recommend some for you.
      </Typography>

      <Box
        component="form"
        onSubmit={handleSubmit(onSubmit)}
        sx={{ display: 'flex', gap: 2, alignItems: 'flex-start', mb: 4 }}
      >
        <TextField
          {...register('prompt', { required: 'Please enter a prompt.' })}
          label="What kind of book are you looking for?"
          placeholder="e.g. A thrilling sci-fi novel about time travel"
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
          {isLoading ? 'Loading…' : 'Submit'}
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
