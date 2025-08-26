import { Body, Controller, Get, Post, Query, Req, Res, UseGuards } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';
import * as bcrypt from 'bcrypt';
import { AuthGuard } from '@nestjs/passport';
import { GoogleOAuthService } from './google-oauth.service';

@Controller('auth')
export class AuthController {
  constructor(
    private users: UsersService,
    private auth: AuthService,
    private google: GoogleOAuthService,
  ) {}

  @Post('register')
  async register(@Body() dto: RegisterDto) {
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.users.createLocal(dto.email, hash, dto.name);
    const token = this.auth.signJwt(user);
    return { token, user: { id: user.id, email: user.email } };
  }

  @Post('login')
  @UseGuards(AuthGuard('local'))
  async login(@Req() req: any) {
    const token = this.auth.signJwt(req.user);
    return { token, user: { id: req.user.id, email: req.user.email } };
  }

  // --- Google LOGIN (SSO) ---
  @Get('google/login')
  googleLogin(@Res() res) {
    const url = this.google.getAuthUrl({ mode: 'login' });
    return res.redirect(url);
  }

  // --- Google CONNECT (прив’язка календаря до вже залогіненого) ---
  @Get('google/connect')
  googleConnect(@Req() req, @Res() res) {
    // очікуємо Bearer JWT → декодувати на фронті й передати uid не потрібно:
    // простіше: фронт додає ?uid=...
    const userId = Number(req.query.uid);
    if (!userId) return res.status(400).send('Missing uid');
    const url = this.google.getAuthUrl({ mode: 'connect', uid: userId });
    return res.redirect(url);
  }

  @Get('google/callback')
  async googleCallback(@Query('code') code: string, @Query('state') state: string, @Res() res) {
    const { tokens, profile } = await this.google.exchangeCode(code);
    const decoded = this.google.decodeState(state);

    if (decoded.mode === 'login') {
      // SSO: створити/оновити юзера по email, зберегти refresh_token, видати JWT та редіректнути у фронт
      const user = await this.users.upsertGoogleUser(profile.email!, profile.name || undefined);
      if (tokens.refresh_token) await this.users.setGoogleRefreshToken(user.id, tokens.refresh_token);
      const jwt = this.auth.signJwt(user);
      return res.redirect(`http://localhost:5173/dashboard?token=${jwt}`);
    }

    if (decoded.mode === 'connect') {
      if (!decoded.uid) return res.status(400).send('Invalid state');
      if (tokens.refresh_token) await this.users.setGoogleRefreshToken(decoded.uid, tokens.refresh_token);
      return res.redirect(`http://localhost:5173/dashboard?connected=1`);
    }

    return res.redirect('http://localhost:5173');
  }
}
