/**
 * @jest-environment jsdom
 */
import fs from 'fs'
import path from 'path'

describe('password email templates', () => {
  test.each(['reset-password', 'welcome-password'])('%s selects only the key text', template => {
    const html = fs.readFileSync(path.resolve(__dirname, `../../../assets/email-templates/${template}.html`), 'utf8')
    const doc = new DOMParser().parseFromString(html, 'text/html')
    const key = Array.from(doc.querySelectorAll('p')).find(element => element.textContent.includes('{{ params.activationKey }}'))
    expect(key.textContent).toBe('{{ params.activationKey }}')
  })

  test('reset email describes the request without jokes', () => {
    const html = fs.readFileSync(path.resolve(__dirname, '../../../assets/email-templates/reset-password.html'), 'utf8')
    expect(html).toContain('because you requested a password reset')
    expect(html).not.toContain('hopefully you')
  })
})
