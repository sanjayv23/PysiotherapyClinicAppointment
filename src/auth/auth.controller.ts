import {
	Controller,
	Post,
	Body,
	Logger,
	UnauthorizedException,
	UseGuards,
	Get,
	Req,
	Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { UnifiedOtpRequestDto } from './dto/unified-otp-request.dto';
import { UnifiedOtpLoginDto } from './dto/unified-otp-login.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentSession } from './decorators/current-session.decorator';
import { Session } from 'src/session/entities/session.entity';
import type { Request, Response } from 'express';
import { Roles } from './decorators/roles.decorator';
import { ConfigService } from '@nestjs/config';

@Controller('auth')
export class AuthController {
	private readonly logger = new Logger(AuthController.name);
	constructor(private readonly authService: AuthService, private readonly configService: ConfigService) {}

	@Post('request-otp')
	async requestUnifiedOtp(@Body() dto: UnifiedOtpRequestDto) {
		console.log('dto', dto.phoneNumber);
		const result = await this.authService.requestUnifiedOtp(
			dto.email,
			dto.phoneNumber,
			false, // isAdmin = false for user requests
		);
		console.log(result);
		if (!result.success) {
			if (result.statusCode === 404) {
				throw new UnauthorizedException(result.message);
			}
			throw new UnauthorizedException(result.message);
		}

		return result;
	}

	@Post('login')
	async loginWithUnifiedOtp(
		@Body() dto: UnifiedOtpLoginDto,

		@Res({ passthrough: true }) res: Response,
		@Req() req: Request,
	) {
		const ipAddress = req.ip || req.connection.remoteAddress;
		const userAgent = req.get('User-Agent');

		const result = await this.authService.loginWithUnifiedOtp(
			dto.email,
			dto.phoneNumber,
			dto.code,
			ipAddress,
			userAgent,
		);

		if (!result.success) {
			throw new UnauthorizedException(result.message);
		}
		const cookieMaxAge = this.configService.get<number>('COOKIE_MAX_AGE');
		res.cookie('auth_token', result.data?.token, {
			httpOnly: true,
			secure: false,
			sameSite: 'lax',
			maxAge: cookieMaxAge,
			path: '/',
		});
		console.error('cookie is not stored');
		console.log(result);
		return result;
	}

	@Post('logout')
	@UseGuards(JwtAuthGuard)
	@Roles('user', 'admin', 'superadmin')
	async logout(
		@CurrentSession() session: Session,
		@Res({ passthrough: true }) res: Response,
	) {
		if (!session) {
			// This safeguard prevents a server error if the session is unexpectedly null.
			// The guard should prevent this, but it's good practice.
			throw new UnauthorizedException('No active session found to log out.');
		}
		const result = await this.authService.logout(session.id);
		res.clearCookie('auth_token', {
			httpOnly: true,
			secure: true, // Use 'true' in production for HTTPS
			sameSite: 'none',
		});
		return result;
	}

	@UseGuards(JwtAuthGuard)
	@Get('verify-token')
	verifyToken(@Req() req: Request) {
		// JwtAuthGuard already attaches user to request
		return { valid: true, user: req['user'] };
	}
}
