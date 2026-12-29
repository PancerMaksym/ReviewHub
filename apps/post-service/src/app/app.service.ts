import { PostDto } from '@review-hub/dto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { MediaType, PrismaService } from '@review-hub/prisma';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import { HttpService } from '@nestjs/axios';
import { PrismaClientValidationError } from '@prisma/client/runtime/client';

@Injectable()
export class AppService {
  constructor(
    private prismaService: PrismaService,
    private jwtService: JwtService,
  ) {}

  async createPost(body: PostDto, req: Request) {
    try {
      const authHeader = req.headers['authorization'];
      if (!authHeader) throw new Error('Header Error');
      const token = authHeader.replace('Bearer ', '');
      const data = await this.jwtService.verify(token);
      const user = await this.prismaService.user.findFirstOrThrow({
        where: { id: data.id },
      });
      if (!user) throw new UnauthorizedException();

      //realizuwatu poshuk ta stworenia
      const media = await this.prismaService.media.create({
        data: {
          type: body.mediaType,
          externalId: body.mediaId,
        },
      });
      const post = await this.prismaService.post.create({
        data: {
          title: body.title,
          content: body.content,
          user: {
            connect: { id: user.id },
          },
          media: {
            connect: { id: media.id },
          },
        },
        include: {
          media: true,
        },
      });
      return post;
    } catch (err) {
      throw new Error("Prisma Error");
    }
  }
}
