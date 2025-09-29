import { IsNotEmpty, IsOptional, IsString, Length } from 'class-validator';

export class CreateTestimonialDto {
	@IsString()
	@IsNotEmpty()
	@Length(1, 150)
	clientName: string;

	@IsOptional()
	@IsString()
	@Length(0, 300)
	clientBio?: string;

	@IsString()
	@IsNotEmpty()
	clientTestimonial: string;
}
