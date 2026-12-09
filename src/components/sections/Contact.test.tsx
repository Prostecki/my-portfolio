import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Contact } from './Contact'

vi.mock('sonner', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}))

beforeEach(() => {
  vi.stubGlobal(
    'fetch',
    vi.fn(async () => new Response(JSON.stringify({ success: true }), { status: 200 })),
  )
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.clearAllMocks()
})

async function submitEmpty(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole('button', { name: /send message/i }))
}

describe('Contact form error handling', () => {
  it('clears a field error as soon as the user corrects that field', async () => {
    const user = userEvent.setup()
    render(<Contact />)

    await submitEmpty(user)
    const nameError = await screen.findByText(/name must be at least 2 characters/i)
    expect(nameError).toBeInTheDocument()

    await user.type(screen.getByLabelText('Name'), 'Mark')

    await waitFor(() => {
      expect(
        screen.queryByText(/name must be at least 2 characters/i),
      ).not.toBeInTheDocument()
    })
  })

  it('leaves other field errors untouched while one is corrected', async () => {
    const user = userEvent.setup()
    render(<Contact />)

    await submitEmpty(user)
    await screen.findByText(/name must be at least 2 characters/i)
    const emailError = await screen.findByText(/invalid email address/i)
    expect(emailError).toBeInTheDocument()

    await user.type(screen.getByLabelText('Name'), 'Mark')

    await waitFor(() => {
      expect(
        screen.queryByText(/name must be at least 2 characters/i),
      ).not.toBeInTheDocument()
    })
    expect(screen.getByText(/invalid email address/i)).toBeInTheDocument()
  })

  it('drops stale errors when a corrected form is submitted successfully', async () => {
    const user = userEvent.setup()
    render(<Contact />)

    await submitEmpty(user)
    await screen.findByText(/invalid email address/i)

    await user.type(screen.getByLabelText('Name'), 'Mark')
    await user.type(screen.getByLabelText('Email'), 'mark@example.com')
    await user.type(
      screen.getByLabelText('Message'),
      'This is a long enough message body.',
    )
    await user.click(screen.getByRole('button', { name: /send message/i }))

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/contact', expect.anything())
    })
    expect(screen.queryByText(/invalid email address/i)).not.toBeInTheDocument()
  })
})

describe('Contact form success state', () => {
  it('replaces the form with a confirmation and lets the user send another', async () => {
    const user = userEvent.setup()
    render(<Contact />)

    await user.type(screen.getByLabelText('Name'), 'Mark')
    await user.type(screen.getByLabelText('Email'), 'mark@example.com')
    await user.type(
      screen.getByLabelText('Message'),
      'This is a long enough message body.',
    )
    await user.click(screen.getByRole('button', { name: /send message/i }))

    expect(await screen.findByRole('status')).toHaveTextContent(/message sent/i)
    expect(screen.queryByLabelText('Name')).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: /send another/i }))
    expect(screen.getByLabelText('Name')).toHaveValue('')
  })
})
