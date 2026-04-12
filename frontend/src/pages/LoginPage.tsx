import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import {
  Box,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
  Alert,
} from '@mui/material'

const USER_LIST: { email: string; id: string }[] = [
  { email: 'alice@example.com', id: '54a2e6bd-2ad5-4674-8963-15725c01d1da' },
  { email: 'bob@example.com', id: '34a2e6bc-2ad5-4674-8963-15725c01d1d2' },
  { email: 'charlie@example.com', id: '14a2e6bd-2ad5-4674-5963-15725c01d1dg' },
]

interface LoginFormValues {
  email: string
  password: string
}

export default function LoginPage() {
  const navigate = useNavigate()
  const [error, setError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>()

  const onSubmit = (data: LoginFormValues) => {
    const found = USER_LIST.find(
      (u) => u.email.toLowerCase() === data.email.toLowerCase(),
    )

    if (!found) {
      setError('Email not found. Please try again.')
      reset()
      return
    }

    document.cookie = `user_id=${found.id}; path=/; SameSite=Strict`
    navigate('/dashboard', { replace: true })
  }

  return (
    <Container maxWidth="xs" sx={{ mt: 12 }}>
      <Paper elevation={3} sx={{ p: 4, borderRadius: 2 }}>
        <Typography variant="h5" fontWeight={700} mb={3} textAlign="center">
          Sign in
        </Typography>

        {error && (
          <Alert
            severity="error"
            onClose={() => setError(null)}
            sx={{ mb: 2 }}
          >
            {error}
          </Alert>
        )}

        <Box
          component="form"
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          display="flex"
          flexDirection="column"
          gap={2}
        >
          <TextField
            label="Email"
            type="email"
            fullWidth
            autoComplete="email"
            error={!!errors.email}
            helperText={errors.email?.message}
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                message: 'Enter a valid email address',
              },
            })}
          />

          <TextField
            label="Password"
            type="password"
            fullWidth
            autoComplete="current-password"
            error={!!errors.password}
            helperText={errors.password?.message}
            {...register('password', {
              required: 'Password is required',
              minLength: { value: 6, message: 'Minimum 6 characters' },
            })}
          />

          <Button
            type="submit"
            variant="contained"
            size="large"
            fullWidth
            disabled={isSubmitting}
            sx={{ mt: 1 }}
          >
            Login
          </Button>
        </Box>
      </Paper>
    </Container>
  )
}
