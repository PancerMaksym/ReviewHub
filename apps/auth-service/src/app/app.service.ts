import { OAuthProviderEnum, PrismaService } from '@review-hub/prisma';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';
import { OAUTH_PROVIDERS } from '../assets/oauth.config';
import { HttpService } from '@nestjs/axios';
import { Request, Response } from 'express';
import { AxiosRequestConfig } from 'axios';

@Injectable()
export class AppService {
  constructor(
    private jwtService: JwtService,
    private prismaService: PrismaService,
    private readonly httpService: HttpService,
  ) {}

  async oauth(provider: OAuthProviderEnum, res: Response) {
    console.log('[Auth] Oauth.start: ', provider);
    try {
      if (provider === OAuthProviderEnum.LOCAL) throw new Error('Wrong method');
      const config = OAUTH_PROVIDERS[provider];

      const url = new URL(config.authorizationUrl);

      url.searchParams.set('client_id', config.clientId!);
      url.searchParams.set('redirect_uri', config.callbackUrl);
      url.searchParams.set('response_type', 'code');
      url.searchParams.set('scope', config.scopes.join(' '));
      //url.searchParams.set('state', state);
      console.log('[Auth] Oauth.end: ', url);
      return res.redirect(url.toString());
    } catch (err) {
      console.log('Err: ', err);
      throw new Error();
    }
  }

  async callback(
    provider: OAuthProviderEnum,
    code: string,
    res: Response,
    state: string,
  ) {
    if (provider === OAuthProviderEnum.LOCAL) throw new Error('Wrong method');
    console.log('[Auth] Callback.start: ', provider);
    const config = OAUTH_PROVIDERS[provider];
    const payload = {
      client_id: config.clientId!,
      client_secret: config.clientSecret!,
      code,
      redirect_uri: config.callbackUrl,
      ...(provider === OAuthProviderEnum.GOOGLE && {
        grant_type: 'authorization_code',
      }),
    };

    const responce = await this.httpService.axiosRef.post(
      config.tokenUrl,
      provider === OAuthProviderEnum.GOOGLE
        ? new URLSearchParams(payload)
        : payload,
      {
        headers: {
          Accept: 'application/json',
          'Content-Type':
            provider === OAuthProviderEnum.GOOGLE
              ? 'application/x-www-form-urlencoded'
              : 'application/json',
        },
      },
    );

    const tokens = responce.data;

    console.log(tokens.access_token);

    const userRes = await this.httpService.axiosRef.get(config.userInfoUrl, {
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${tokens.access_token}`,
      },
    });

    const user = userRes.data;

    const oauthUser =
      provider === OAuthProviderEnum.GOOGLE
        ? {
            providerAccountId: String(user.sub),
            email: user.email ?? null,
            name: user.name ?? null,
            avatarUrl: user.picture ?? null,
          }
        : {
            providerAccountId: String(user.id),
            email: user.email ?? null,
            name: user.name ?? null,
            avatarUrl: user.avatar_url ?? null,
          };

    const oauthProvider = await this.prismaService.oAuthProvider.findUnique({
      where: {
        provider,
        providerAccountId: oauthUser.providerAccountId,
      },
      include: {
        user: true,
      },
    });

    let dbUser;

    if (oauthProvider) {
      dbUser = oauthProvider.user;
    } else {
      dbUser = await this.prismaService.user.create({
        data: {
          email: oauthUser.email,
          password: null,
          oAuthProviders: {
            create: {
              provider,
              providerAccountId: oauthUser.providerAccountId,
            },
          },
        },
        include: {
          oAuthProviders: true,
        },
      });
    }

    const token = await this.jwtService.signAsync(
      {
        id: dbUser.id,
        login: dbUser.email,
      },
      {
        expiresIn: '14d',
      },
    );

    res.cookie('access_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 14 * 24 * 60 * 60 * 1000,
    });

    console.log('[Auth] Callback.end: ', res);

    return res.redirect('http://localhost:3000/account');
  }

  async login(
    login: string,
    provider: OAuthProviderEnum,
    res: Response,
    password?: string,
  ): Promise<any> {
    try {
      console.log('[Auth] Login.start: ', login, password);
      const user = await this.prismaService.user.findUnique({
        where: { email: login },
      });
      if (!user && provider !== OAuthProviderEnum.LOCAL) {
        return await this.oauth(provider, res);
      }
      if (!user || !user.password || !password) {
        throw new UnauthorizedException('Use OAuth login');
      }

      const valid = await argon2.verify(user.password, password);

      if (!valid) {
        throw new UnauthorizedException();
      }

      const token = await this.jwtService.signAsync(
        { id: user.id, login: user.email },
        {
          expiresIn: '14d',
        },
      );
      console.log('[Auth] Login.end: ', token);
      return token;
    } catch (err) {
      console.log('[Auth] Login.error: ', err);
      throw new Error();
    }
  }

  async register(login: string, password?: string): Promise<any> {
    try {
      console.log('[Auth] Register.start: ', login, password);
      const user = await this.prismaService.user.findFirst({
        where: { email: login },
      });
      if (user) throw new Error('User Exist');

      const hash = password ? await argon2.hash(password) : null;
      const newUser = await this.prismaService.user.create({
        data: {
          email: login,
          password: hash,
        },
        include: {
          oAuthProviders: true,
        },
      });
      console.log('[Auth] Register.end: ', newUser);
      return 'Success';
    } catch (err) {
      console.log('[Auth] Register.error: ', err);
      throw new Error();
    }
  }

  async getUser(id: number): Promise<any> {
    try {
      console.log('[Auth] GetUser.start: ', id);
      const user = await this.prismaService.user.findFirstOrThrow({
        where: { id: id },
      });
      console.log('[Auth] GetUser.end: ', user);
      return user;
    } catch (err) {
      console.log('[Auth] GetUser.error: ', err);
      throw new Error();
    }
  }

  async getPost(id: number): Promise<any> {
    try {
      console.log('[Auth] GetPost.start: ', id);
      const post = this.prismaService.post.findFirstOrThrow({
        where: { id: id },
      });
      console.log('[Auth] GetPost.end: ', post);
      return post;
    } catch (err) {
      console.log('[Auth] GetPost.error: ', err);
      throw new Error();
    }
  }

  async getMe(req: Request): Promise<any> {
    try {
      console.log('[Auth] GetMe.start: ', req);
      const authHeader = req.headers['authorization'];
      if (!authHeader) throw new Error('Header Error');
      const token = authHeader.replace('Bearer ', '');
      const data = await this.jwtService.verify(token);
      const user = await this.prismaService.user.findFirstOrThrow({
        where: { id: data.id },
        include: {
          posts: true,
          followers: true,
          following: true,
        },
      });
      console.log('[Auth] GetMe.end: ', user);
      return user;
    } catch (err) {
      console.log('[Auth] GetMe.error: ', err);
      throw new Error();
    }
  }

  async pPost(body: any, req: Request) {
    const config: AxiosRequestConfig = {
      headers: req.headers,
      params: req.query,
    };

    return await this.httpService.axiosRef.request({
      url: 'http://post-service:3000',
      method: 'POST',
      data: body,
      ...config
    });
  }
}
