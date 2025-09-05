import {
	Controller,
	Post,
	Body,
	Logger,
	UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RequestAdminOtpDto } from './dto/request-admin-otp.dto';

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

	@Post('admin/verify-otp')
	async verifyAdminOtp(@Body() dto: { email: string; code: string }) {
		const valid = await this.authService.verifyEmailOtp(dto.email, dto.code);
		if (!valid.data) {
			throw new UnauthorizedException(valid.message);
		}
		const token = await this.authService.generateTokenForPatient(dto)
		return { message: valid.message , token: token};
	}
}
