import vm from 'vm'
import serverReactRender from '../server-react-render'

function renderBrowserEnv(window = {}) {
  const req = { hostname: 'localhost', path: '/', url: '/' }
  const res = { locals: {}, send: jest.fn() }
  serverReactRender(() => null, req, res, jest.fn())
  expect(res.send).toHaveBeenCalledTimes(1)
  const html = res.send.mock.calls[0][0]
  for (const [, script] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
    vm.runInNewContext(script, { window })
  }
  return window.process.env
}

describe('serverReactRender BROWSER_ENV', () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv, NODE_ENV: 'test', PUBLIC_NAME: 'Demo', SERVER_ONLY: 'private' }
    delete process.env.BROWSER_ENV
  })

  afterEach(() => {
    process.env = originalEnv
  })

  test('exposes only the listed server variables in the browser', () => {
    process.env.BROWSER_ENV = 'NODE_ENV,PUBLIC_NAME'
    expect(renderBrowserEnv()).toEqual({ NODE_ENV: 'test', PUBLIC_NAME: 'Demo' })
  })

  test('defaults to development when BROWSER_ENV is unset', () => {
    expect(renderBrowserEnv()).toEqual({ NODE_ENV: 'development' })
  })

  test('preserves existing browser variables and defaults NODE_ENV when omitted', () => {
    process.env.BROWSER_ENV = 'PUBLIC_NAME'
    const window = { process: { env: { EXISTING: 'keep' } } }
    expect(renderBrowserEnv(window)).toEqual({ EXISTING: 'keep', PUBLIC_NAME: 'Demo', NODE_ENV: 'development' })
  })
})
