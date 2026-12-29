import { Injectable } from '@nestjs/common';
import type { GraphQLResolveInfo } from 'graphql';
import { print } from 'graphql';
import { GraphQLClient } from 'graphql-request';

@Injectable()
export class PostService {
  private readonly client: GraphQLClient;

  constructor() {
    this.client = new GraphQLClient(`http://post-service:3000/graphql`);
  }

  async findAll(info: GraphQLResolveInfo) {
    const selectionSet = info.fieldNodes[0].selectionSet!;

    const query = `
      query {
        posts ${print(selectionSet)}
      }
    `;

    return await this.client.request(query);
  }

  async findOne(id: number, info: GraphQLResolveInfo) {
    const selectionSet = info.fieldNodes[0].selectionSet!;

    const query = `
      query(id: ${id}) {
        post ${print(selectionSet)}
      }
    `;

    return await this.client.request(query);
  }
}
