import {
	Injectable,
	CanActivate,
	ExecutionContext,
	UnauthorizedException,
} from '@nestjs/common';
import { SessionService } from 'src/session/session.service';
import { Request } from 'express';

@Injectable()
export class JwtAuthGuard implements CanActivate {
	constructor(private readonly sessionService: SessionService) {}

	async canActivate(context: ExecutionContext): Promise<boolean> {
		const request = context.switchToHttp().getRequest<Request>();
		const token =
			this.extractTokenFromHeader(request) ??
			this.extractTokenFromCookie(request);

		if (!token) {
			throw new UnauthorizedException('No token provided');
		}

		const session = await this.sessionService.validateSession(token);
		if (!session) {
			throw new UnauthorizedException('Invalid or expired session');
		}
		
		// Attach user and session to request
		request['user'] = {
			id: session.user.id,
			name: session.user.name,
			email: session.user.email,
			phoneNumber: session.user.phoneNumber,
			role: session.user.role,
			isOtpVerified: session.user.isOtpVerified,
		};
		request['session'] = session;
		// console.log('session is', session);
		// console.log('request',request['user'])
		return true;
	}

	private extractTokenFromHeader(request: Request): string | undefined {
		const [type, token] = request.headers.authorization?.split(' ') ?? [];
		return type === 'Bearer' ? token : undefined;
	}

	private extractTokenFromCookie(request: Request): string | undefined {
		return (request as any).cookies?.auth_token;
	}
}
