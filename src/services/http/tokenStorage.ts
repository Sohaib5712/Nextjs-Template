// Access token is kept in module memory (not localStorage).
// On page refresh it's lost — the Axios response interceptor will
// silently call /auth/refresh (using the httpOnly cookie) and retry.
let _accessToken: string | null = null;

export const tokenStorage = {
  getAccessToken: (): string | null => _accessToken,
  setAccessToken: (token: string | null): void => {
    _accessToken = token;
  },
  clearAccessToken: (): void => {
    _accessToken = null;
  },
};
