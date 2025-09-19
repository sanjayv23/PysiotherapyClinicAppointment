import {
	Controller,
	Post,
	Body,
	Logger,
	UnauthorizedException,
	UseGuards,
	Get,
	Req,
	Delete,
	BadRequestException,
	Res,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RequestAdminOtpDto } from './dto/request-admin-otp.dto';
import { RequestUserOtpDto } from './dto/request-user-otp.dto';
import { AdminLoginDto } from './dto/admin-login.dto';
<<<<<<< Updated upstream
import { RequestMobileOtpDto } from './dto/request-mobile-otp.dto';
import { RequestAdminMobileOtpDto } from './dto/request-admin-mobile-otp.dto';
import { MobileLoginDto } from './dto/mobile-login.dto';
=======
import { UnifiedOtpRequestDto } from './dto/unified-otp-request.dto';
import { UnifiedOtpLoginDto } from './dto/unified-otp-login.dto';
>>>>>>> Stashed changes
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { CurrentUser } from './decorators/current-user.decorator';
import { CurrentSession } from './decorators/current-session.decorator';
import { User } from 'src/user/entities/user.entity';
import { Session } from 'src/session/entities/session.entity';
import type { Request, Response } from 'express';
import { Roles } from './decorators/roles.decorator';

@Controller('auth')
export class AuthController {
	private readonly logger = new Logger(AuthController.name);
	constructor(private readonly authService: AuthService) {}

	@Post('admin/request-otp')
	async requestAdminOtp(@Body() dto: RequestAdminOtpDto) {
		const ok = await this.authService.requestEmailOtp(dto.email);

		if (!ok) {
			this.logger.error(`Unauthorized OTP request for email: ${dto.email}`);
			throw new UnauthorizedException('Email is not an admin/superadmin');
		}
		return { message: 'OTP sent' };
	}

	@Post('user/request-otp')
	async requestUserOtp(@Body() dto: RequestUserOtpDto) {
		const ok = await this.authService.requestUserEmailOtp(dto.email);
		console.log(dto);
		console.log(ok);
		if (!ok) {
			this.logger.error(
				`Unauthorized OTP request for user email: ${dto.email}`,
			);
			throw new UnauthorizedException('Email not found');
		}
		return { message: 'OTP sent' };
	}

	@Post('admin/verify-otp')
	async verifyAdminOtp(@Body() dto: { email: string; code: string }) {
		if (!dto.email) {
			throw new BadRequestException('Email is required');
		}
		const valid = await this.authService.verifyEmailOtp(dto.email, dto.code);
		if (!valid.data) {
			throw new UnauthorizedException(valid.message);
		}
		return { message: valid.message };
	}

	@Post('admin/login')
	async adminLogin(@Body() dto: AdminLoginDto, @Req() req: Request) {
		const ipAddress = req.ip || req.connection.remoteAddress;
		const userAgent = req.get('User-Agent');

		const result = await this.authService.loginWithOtp(
			dto.email,
			dto.code,
			ipAddress,
			userAgent,
		);

		if (!result.success) {
			throw new UnauthorizedException(result.message);
		}

		return result;
	}

	@Post('user/login')
	async userLogin(
		@Body() dto: AdminLoginDto,
		@Req() req: Request,
		@Res({ passthrough: true }) res: Response,
	) {
		const ipAddress = req.ip || req.connection.remoteAddress;
		const userAgent = req.get('User-Agent');
		console.log(dto);
		const result = await this.authService.loginWithOtp(
			dto.email,
			dto.code,
			ipAddress,
			userAgent,
		);

		if (!result.success) {
			throw new UnauthorizedException(result.message);
		}
		if (result.success) {
			res.cookie('auth_token', result.data?.token, {
				httpOnly: true,
				secure: process.env.NODE_ENV === 'production',
				sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
				maxAge: 24 * 60 * 60 * 1000,
			});
			return result;
		
	}}

<<<<<<< Updated upstream
	@Post('admin/request-mobile-otp')
	async requestAdminMobileOtp(@Body() dto: RequestAdminMobileOtpDto) {
		const ok = await this.authService.requestAdminMobileOtp(dto.phoneNumber);
		if (!ok) {
			this.logger.error(`Unauthorized mobile OTP request for phone: ${dto.phoneNumber}`);
			throw new UnauthorizedException('Phone number is not registered as admin/superadmin');
		}
		return { message: 'Mobile OTP sent' };
	}

	@Post('user/request-mobile-otp')
	async requestUserMobileOtp(@Body() dto: RequestMobileOtpDto) {
		const ok = await this.authService.requestMobileOtp(dto.phoneNumber);
		if (!ok) {
			this.logger.error(`Mobile OTP request failed for phone: ${dto.phoneNumber}`);
			throw new UnauthorizedException('Phone number not found');
		}
		return { message: 'Mobile OTP sent' };
	}

	@Post('admin/mobile-login')
	async adminMobileLogin(
		@Body() dto: MobileLoginDto,
=======
	// Unified OTP Endpoints
	@Post('request-otp')
	async requestUnifiedOtp(@Body() dto: UnifiedOtpRequestDto) {
		const result = await this.authService.requestUnifiedOtp(
			dto.email,
			dto.phoneNumber,
			false, // isAdmin = false for user requests
		);
		console.log(result)
		if (!result.success) {
			if (result.statusCode === 404) {
				throw new UnauthorizedException(result.message);
			}
			throw new UnauthorizedException(result.message);
		}

		return result;
	}

	@Post('admin/request-otp-unified')
	async requestAdminUnifiedOtp(@Body() dto: UnifiedOtpRequestDto) {
		const result = await this.authService.requestUnifiedOtp(
			dto.email,
			dto.phoneNumber,
			true, // isAdmin = true for admin requests
		);

		if (!result.success) {
			if (result.statusCode === 404) {
				throw new UnauthorizedException(result.message);
			}
			if (result.statusCode === 403) {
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

		res.cookie('auth_token', result.data?.token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
			maxAge: 24 * 60 * 60 * 1000,
		});

		return result;
	}

	@Post('admin/login-unified')
	async adminLoginWithUnifiedOtp(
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
		// {
		//   user: {
		//     id: '763af6ed-98cc-4bc5-8ced-2f244973d8b7',
		//     name: 'sanjayan',
		//     email: 'sanjayansanjay308@gmail.com',
		//     phoneNumber: '+917339354512',
		//     role: 'superadmin'
		//   }
		if (!result.success) {
			throw new UnauthorizedException(result.message);
		}

<<<<<<< Updated upstream
=======
		// Additional check for admin role
		if (
			!result.data ||
			!['admin', 'superadmin'].includes(result.data.user.role)
		) {
			throw new UnauthorizedException('Admin privileges required');
		}

		res.cookie('auth_token', result.data?.token, {
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
			maxAge: 24 * 60 * 60 * 1000,
		});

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
			secure: process.env.NODE_ENV === 'production', // Use 'true' in production for HTTPS
			sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
		});
		return result;
	}

	@Delete('logout-all')
	@UseGuards(JwtAuthGuard)
	async logoutAllSessions(@CurrentUser() user: User) {
		console.log('user', user);
		return this.authService.logoutAllSessions(user.id);
	}

	@Get('profile')
	@UseGuards(JwtAuthGuard)
	async getProfile(@CurrentUser() user: User) {
		return {
			success: true,
			message: 'Profile retrieved successfully',
			data: {
				id: user.id,
				name: user.name,
				email: user.email,
				role: user.role,
				isOtpVerified: user.isOtpVerified,
				createdAt: user.createdAt,
				updatedAt: user.updatedAt,
			},
			statusCode: 200,
		};
	}
}
