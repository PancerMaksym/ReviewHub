import { Controller, Req, Post, Body } from '@nestjs/common';
import { AppService } from './app.service';
import { PostDto } from '@review-hub/dto'
import type {Request} from 'express'

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Post()
  createPost(@Body() body: PostDto, @Req() req: Request) {
    return this.appService.createPost(body, req);
  }
}
