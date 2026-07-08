import { IsEmail, IsNotEmpty, IsString } from 'class-validator';

export class LoginWithPasswordDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;
}
