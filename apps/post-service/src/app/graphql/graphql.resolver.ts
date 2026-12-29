import { Query, Resolver, Context, Args } from '@nestjs/graphql';
import { PostModel } from '@review-hub/entity';
import { GraphqlService } from './graphql.service';
import type { Request } from 'express';

@Resolver()
export class GraphqlResolver {
  constructor(private readonly graphService: GraphqlService){};

  @Query(()=>PostModel)
  async getPost(@Args('id') id: number) {
    return await this.graphService.getPost(id);
  }

  @Query(()=>[PostModel])
  async getPosts() {
    return await this.graphService.getPosts();
  }
}
