import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';

export class CreateUserDto {
  @ApiProperty({
    example: 'Felipe Fernandes',
  })
  @IsNotEmpty()
  name!: string;

  @ApiProperty({
    example: 'felipe@email.com',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: '12345678',
  })
  @MinLength(6)
  password!: string;
}