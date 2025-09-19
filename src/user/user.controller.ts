import {
	Controller,
	Get,
	Post,
	Body,
	Patch,
	Param,
	Delete,
	UseGuards,
	Req,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Roles } from 'src/auth/decorators/roles.decorator';
import { JwtAuthGuard } from 'src/auth/guards/jwt-auth.guard';
import { RolesGuard } from 'src/auth/guards/roles-base-authorization.guard';

@Controller('user')
export class UserController {
	constructor(private readonly userService: UserService) {}
	
	@Post()
	create(@Body() createUserDto: CreateUserDto) {
		return this.userService.create(createUserDto);
	}
	@Get()
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles( 'admin', 'superadmin')
	findAll() {
		return this.userService.findAll();
	}
	
	@Get('me')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles( 'user', 'admin', 'superadmin')
	findOne(@Req() req) {
		const userId  = req.user.id
		console.log('userId', userId)
		return this.userService.findOne(userId);
	}
	
	@Patch(':id')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles( 'user','admin', 'superadmin')
	update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
		return this.userService.update(id, updateUserDto);
	}
	
	@Delete(':id')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles( 'user', 'admin', 'superadmin')
	remove(@Param('id') id: string) {
		return this.userService.remove(id);
	}
}
