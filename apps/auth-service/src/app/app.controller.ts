import { Body, Controller, Get, Post, Param, Req, Query, Res, Injectable, PipeTransform, BadRequestException } from '@nestjs/common';
import { AppService } from './app.service';
import { ApiOkResponse } from '@nestjs/swagger';
import { AuthEntity } from '@review-hub/entity';
import { LoginDto } from '@review-hub/dto';
import { OAuthProviderEnum } from '@review-hub/prisma';
import type { Response, Request } from 'express';

@Injectable()
export class UppercasePipe implements PipeTransform {
  transform(value: string): string {
    const provider = value.toUpperCase();

    if (!Object.values(OAuthProviderEnum).includes(provider as any)) {
      throw new BadRequestException('Unknown OAuth provider');
    }

    return provider;
  }
}


@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post('/login/:provider')
  @ApiOkResponse({ type: AuthEntity })
  async login(@Body() { email, password }: LoginDto, @Param('provider') provider: OAuthProviderEnum, @Res() res: Response) {
    return await this.appService.login(email, provider, res, password);
  }

  @Post('/register/')
  async register(@Body() { email, password }: LoginDto) {
    return await this.appService.register(email, password);
  }

  @Get('/user/:id')
  async getUser(@Param('id') id: number) {
    return await this.appService.getUser(id);
  }

  @Get('/user/post')
  async getPost(@Param('id') id: number) {
    return await this.appService.getPost(id);
  }

  @Get('/oauth/:provider')
  async oAuth(@Res() res: Response, @Param('provider', new UppercasePipe()) provider: OAuthProviderEnum) {
    return await this.appService.oauth(provider, res)
  }

  @Get(`/callback/:provider`)
  async callBack(
    @Query('code') code: string,
    @Query('state') state: string,
    @Param('provider', new UppercasePipe()) provider: OAuthProviderEnum,
    @Res() res: Response
  ) {
    return await this.appService.callback(provider, code, res, state)
  }

  @Get('/me')
  async geMe(@Req() req: Request) {
    return await this.appService.getMe(req);
  }
}
