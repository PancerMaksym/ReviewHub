import { ObjectType, Field, Int, ID } from '@nestjs/graphql';

@ObjectType()
export class PostModel {
  @Field(() => ID)
  id!: number;

  @Field()
  title!: string;

  @Field()
  content!: string;

  @Field(() => Int)
  mediaId!: number;

  @Field(() => Int)
  userId!: number;

  @Field()
  createdAt!: Date;

  @Field()
  updatedAt!: Date;
}
