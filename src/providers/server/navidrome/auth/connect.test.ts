import { connect } from './connect';
import { serverFetch } from '@/features/mtls/serverFetch';

jest.mock('@/features/mtls/serverFetch', () => ({ serverFetch: jest.fn() }));

const mockServerFetch = serverFetch as jest.MockedFunction<typeof serverFetch>;

const headersOf = (): Record<string, string> =>
  (mockServerFetch.mock.calls[0][1]?.headers ?? {}) as Record<string, string>;

describe('Navidrome connect', () => {
  beforeEach(() => {
    jest.resetAllMocks();
    mockServerFetch.mockResolvedValue({
      ok: true,
      json: async () => ({
        'subsonic-response': {
          status: 'ok',
          musicFolders: { musicFolder: [{ id: '1', name: 'Music' }] },
        },
      }),
    } as Response);
  });

  it('returns the music folders', async () => {
    await expect(connect('https://music.example', 'zack', 'secret'))
      .resolves.toEqual({ success: true, libraries: [{ id: '1', name: 'Music' }] });
  });

  it('sends configured custom headers on the login request', async () => {
    await connect(
      'https://music.example',
      'zack',
      'secret',
      undefined,
      [
        { name: 'X-Api-Key', value: 'proxy-secret' },
        { name: 'X-Authentik-Username', value: 'zack' },
      ]
    );

    expect(headersOf()).toMatchObject({
      'X-Api-Key': 'proxy-secret',
      'X-Authentik-Username': 'zack',
    });
  });
});
