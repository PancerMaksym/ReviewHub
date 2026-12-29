import { Module } from '@nestjs/common';
import { GraphqlResolver } from './graphql.resolver';
import { GraphqlService } from './graphql.service';
import { PrismaModule } from '@review-hub/prisma';

@Module({
  imports: [
    PrismaModule,
  ],
  providers: [GraphqlResolver, GraphqlService]
})
export class GraphqlModule {}
