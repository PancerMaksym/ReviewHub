import { OAuthProviderEnum } from '@review-hub/prisma'

export const OAUTH_PROVIDERS = {
  [OAuthProviderEnum.GOOGLE]: {
    clientId: process.env.GOOGLE_ID,
    authorizationUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
    tokenUrl: 'https://oauth2.googleapis.com/token',
    userInfoUrl: 'https://openidconnect.googleapis.com/v1/userinfo',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    callbackUrl: 'http://localhost/auth/callback/google',
    tokenRequestFormat: 'form',
    scopes: ['openid', 'email', 'profile'],
  },

  [OAuthProviderEnum.GITHUB]: {
    clientId: process.env.GITHUB_ID,
    authorizationUrl: 'https://github.com/login/oauth/authorize',
    tokenUrl: 'https://github.com/login/oauth/access_token',
    userInfoUrl: 'https://api.github.com/user',
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
    callbackUrl: 'http://localhost/auth/callback/github',
    tokenRequestFormat: 'json',
    scopes: ['read:user', 'user:email'],
  }
} as const;
