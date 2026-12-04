import {
  Controller,
  Post,
  Body,
  UseGuards,
  Request,
  Get,
} from '@nestjs/common';

import { AuthService } from './auth.service';
import { JwtAuthGuard } from './jwt-auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  // REGISTER
  @Post('register')
  async register(
    @Body()
    body: {
      username: string;
      password: string;
    },
  ) {
    return this.authService.register(
      body.username,
      body.password,
    );
  }

  // LOGIN
  @Post('login')
  async login(
    @Body()
    body: {
      username: string;
      password: string;
    },
  ) {
    return this.authService.login(
      body.username,
      body.password,
    );
  }

  // PROFILE
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  async profile(@Request() req: any) {
    return req.user;
  }
}