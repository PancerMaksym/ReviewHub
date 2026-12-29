import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { GraphqlModule } from './graphql/graphql.module';
import { JwtModule } from '@nestjs/jwt';
import { jwtConstants } from '../assets/constants';
import { PrismaModule } from '@review-hub/prisma';

@Module({
  imports: [
    GraphqlModule,
    PrismaModule,
    JwtModule.register({
      global: true,
      secret: jwtConstants.secret,
      signOptions: { expiresIn: '14d' },
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
