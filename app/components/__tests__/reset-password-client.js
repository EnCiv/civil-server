/**
 * @jest-environment jsdom
 */
import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import ResetPassword from '../../web-components/reset-password'

jest.mock(
  'civil-client',
  () => ({
    ResetPassword: require('civil-client/dist/components/auth-form/reset-password').default,
  }),
  { virtual: true }
)

describe('reset-password with the packaged civil-client', () => {
  beforeEach(() => {
    jest.useFakeTimers()
    jest.spyOn(console, 'error').mockImplementation(() => {})
    window.socket = { emit: jest.fn() }
    window.history.pushState({}, '', '/resetPassword?t=token&p=/join')
  })

  afterEach(() => {
    jest.useRealTimers()
    jest.restoreAllMocks()
    delete window.socket
  })

  function submitReset() {
    render(<ResetPassword />)
    const [event, token, precheck] = window.socket.emit.mock.calls[0]
    expect([event, token]).toEqual(['check-reset-token', 'token'])
    act(() => precheck({ success: true, expired: false }))
    fireEvent.change(screen.getByLabelText('RESET KEY FROM EMAIL'), { target: { value: 'key' } })
    fireEvent.change(screen.getByLabelText('NEW PASSWORD'), { target: { value: 'password' } })
    fireEvent.change(screen.getByLabelText('CONFIRM PASSWORD'), { target: { value: 'password' } })
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }))
    const [resetEvent, resetToken, key, password, callback] = window.socket.emit.mock.calls[1]
    expect([resetEvent, resetToken, key, password]).toEqual(['reset-password', 'token', 'key', 'password'])
    return callback
  }

  test('shows success rather than an error for a successful reset response', () => {
    const callback = submitReset()
    act(() => callback({ success: true }))
    expect(screen.getByText('Your password was successfully reset! Redirecting you back...')).toBeInTheDocument()
  })

  test('shows the resend view if the key expires after the precheck', () => {
    const callback = submitReset()
    act(() => callback({ success: false, code: 'RESET_KEY_EXPIRED', message: 'Expired' }))
    expect(screen.getByText('Expired')).toBeInTheDocument()
    expect(screen.getByLabelText('Email address')).toBeInTheDocument()
  })
})
