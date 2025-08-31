import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from 'src/user/entities/user.entity';
import { UserService } from 'src/user/user.service';
import { SeedService } from './seed.service';

@Module({
	imports: [TypeOrmModule.forFeature([User])],
	providers: [UserService, SeedService],
})
export class SeedModule {}
