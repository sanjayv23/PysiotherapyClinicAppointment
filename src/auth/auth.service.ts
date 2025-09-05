import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { OtpService } from 'src/otp/otp.service';
import { UserService } from 'src/user/user.service';
import { Role } from 'src/user/enum/role.enum';
import { EmailService } from 'src/email/email.service';


@Injectable()
export class AuthService {
	constructor(
		private readonly otpService: OtpService,
		private readonly userService: UserService,
		private readonly emailService: EmailService,
		private jwtService : JwtService
	) {}

	async requestEmailOtp(email: string) {
		const user = await this.userService.findByEmail(email);
		if (!user || ![Role.ADMIN, Role.SUPERADMIN].includes(user.role)) {
			return false;
		}
		const code = await this.otpService.generateOtp({
			to: email,
			channel: 'email',
		});
		this.emailService.sendMail({
			to: email,
			subject: 'Your OTP Code',
			text: `Your OTP code is ${code}`,
		});

		console.log('OTP Code:', code);
		return true;
	}

	async verifyEmailOtp(email: string, code: string) {
		return this.otpService.verifyOtp({ to: email, channel: 'email', code });
	}
	async generateTokenForPatient(dto:{email:string}){
		const payload = {email:dto.email , role: 'PATIENT'}
		return this.jwtService.sign(payload)
	}
}
