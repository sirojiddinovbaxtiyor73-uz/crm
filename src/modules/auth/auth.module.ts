import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtModule } from "@nestjs/jwt"
import { RedisService } from '../../common/redis/redis.service';

@Module({
  imports: [
    JwtModule.register({
      global:true,
      secret: process.env.JWT_SECRET,
      signOptions: {
        expiresIn: "2h"
      }
    })
  ],
  controllers: [AuthController],
  providers: [AuthService,RedisService]
})
export class AuthModule { }
