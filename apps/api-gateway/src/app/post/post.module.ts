import { Module } from '@nestjs/common';
import { PostService } from './post.service';
import { PostResolver } from './post.resolver';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver } from '@nestjs/apollo';
import type { Request, Response } from 'express';

@Module({
  imports: [
    GraphQLModule.forRoot({
      driver: ApolloDriver,
      autoSchemaFile: true,
      debug: true,
      playground: false,
      context: ({ req, res }: { req: Request; res: Response }) => ({ req, res }),
      cors: {
        credentials: true,
        origin: true,
      },
    }),
  ],
  providers: [PostService, PostResolver]
})
export class PostModule {}
