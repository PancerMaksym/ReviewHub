import { Injectable } from '@nestjs/common';
import { PrismaService } from '@review-hub/prisma';

@Injectable()
export class GraphqlService {
  constructor(
    private prismaService: PrismaService,
  ) { }

  async getPost(id: number) {
    return await this.prismaService.post.findUnique({where: {id}})
  }

  async getPosts() {
    return await this.prismaService.post.findMany({take: 5})
  }
}
