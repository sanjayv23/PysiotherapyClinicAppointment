import { Module } from '@nestjs/common';
import { DatabaseModule } from './database/database.module';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './user/user.module';
import { OptModule } from './opt/opt.module';
import { SeedModule } from './seed/seed.module';

@Module({
	imports: [
		ConfigModule.forRoot({ isGlobal: true }),
		DatabaseModule,
		UserModule,
		OptModule,
		SeedModule,
	],
	controllers: [],
	providers: [],
})
export class AppModule {}
