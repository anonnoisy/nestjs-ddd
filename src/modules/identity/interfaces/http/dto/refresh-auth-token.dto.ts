import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshAuthTokenDto {
  @IsString()
  @IsNotEmpty()
  refreshToken!: string;
}
