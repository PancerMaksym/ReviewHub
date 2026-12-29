import { Controller, All, Req, Res, Get } from '@nestjs/common';
import { AppService } from './app.service';
import type { Request, Response } from 'express';

@Controller('auth')
export class AppController {
  constructor(private readonly appService: AppService) {}

  @All('*')
  async getData(@Req() req: Request, @Res() res: Response) {
    return this.appService.getAuth(req, res);
  }
}
