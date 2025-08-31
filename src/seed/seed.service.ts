import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Role } from 'src/user/enum/role.enum';
import { UserService } from 'src/user/user.service';

@Injectable()
export class SeedService implements OnModuleInit {
	private readonly logger = new Logger(SeedService.name);
	constructor(
		private readonly userService: UserService,
		private readonly configService: ConfigService,
	) {}

	async onModuleInit() {
		const superAdminEmail: string =
			this.configService.getOrThrow('SUPERADMIN_EMAIL');
		const adminEmail: string = this.configService.getOrThrow('ADMIN_EMAIL');
		const superAdminName: string =
			this.configService.getOrThrow('SUPERADMIN_NAME');
		const adminName: string = this.configService.getOrThrow('ADMIN_NAME');

		if (superAdminEmail && superAdminName) {
			await this.userService.seedAdmins({
				email: superAdminEmail,
				name: superAdminName,
				role: Role.SUPERADMIN,
			});
			this.logger.log(`Superadmin seeded: ${superAdminEmail}`);
		}

		if (adminEmail && adminName) {
			await this.userService.seedAdmins({
				email: adminEmail,
				name: adminName,
				role: Role.ADMIN,
			});
			this.logger.log(`Admin seeded: ${adminEmail}`);
		}
	}
}
