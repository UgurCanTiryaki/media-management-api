import { Controller, Post, UseGuards, Body } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiBearerAuth,
  ApiBody,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';

import { AuthService } from './auth.service';
import { type UserDocument } from 'src/users/schemas/users.schema';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { LoginDto, RegisterDto } from './dto/auth.dto';
import { JwtRefreshAuthGuard } from './guards/jwt-refresh-auth.guard';

const tokenResponseSchema = {
  example: {
    accessToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
    refreshToken: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  },
};

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: RegisterDto })
  @ApiCreatedResponse({
    schema: { example: { id: '507f1f77bcf86cd799439011' } },
  })
  register(@Body() registerDto: RegisterDto) {
    return this.authService.register(registerDto);
  }

  @Post('login')
  @UseGuards(AuthGuard('local'))
  @ApiOperation({ summary: 'Login and obtain JWT tokens' })
  @ApiBody({ type: LoginDto })
  @ApiOkResponse({ schema: tokenResponseSchema })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials' })
  login(@CurrentUser() user: UserDocument) {
    return this.authService.login(user);
  }

  @Post('refresh')
  @UseGuards(JwtRefreshAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Refresh access token using refresh token' })
  @ApiOkResponse({ schema: tokenResponseSchema })
  @ApiUnauthorizedResponse({ description: 'Invalid or expired refresh token' })
  async refresh(@CurrentUser() user: UserDocument) {
    return this.authService.login(user);
  }
}
