import { Query, Resolver, Args, Info } from '@nestjs/graphql';
import { PostService } from './post.service';
import { PostModel } from '@review-hub/entity';
import type { GraphQLResolveInfo } from 'graphql';

@Resolver()
export class PostResolver {
  constructor(public readonly postService: PostService) {}

  @Query(() => [PostModel])
  posts(@Info() info: GraphQLResolveInfo) {
    return this.postService.findAll(info);
  }

  @Query(() => PostModel)
  post(@Args('id') id: number, @Info() info: GraphQLResolveInfo) {
    return this.postService.findOne(id, info);
  }
}
