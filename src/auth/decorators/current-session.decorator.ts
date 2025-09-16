import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { Session } from 'src/session/entities/session.entity';

export const CurrentSession = createParamDecorator(
	(data: unknown, ctx: ExecutionContext): Session => {
		const request = ctx.switchToHttp().getRequest();
		return (request as any).authSession;
	},
);
