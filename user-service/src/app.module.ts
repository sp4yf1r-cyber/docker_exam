import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule } from '@nestjs/config';
import { UsersModule } from './users/users.module';
import { UserProfile } from './users/entities/user-profile.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRootAsync({
      useFactory: () => ({
        type: 'postgres',
        url: process.env.DATABASE_URL,
        entities: [UserProfile],
        synchronize: true,
        logging: false,
        retryAttempts: 10,
        retryDelay: 3000,
      }),
    }),
    UsersModule,
  ],
})
export class AppModule {}
