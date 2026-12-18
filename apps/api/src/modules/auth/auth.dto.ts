import { IsEmail, IsNotEmpty, IsString, MinLength, MaxLength, IsUUID } from 'class-validator';

export class RegisterDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(10) @MaxLength(72) password!: string;
  @IsString() @IsNotEmpty() @MaxLength(160) fullName!: string;
  @IsString() @IsNotEmpty() @MaxLength(180) organizationName!: string;
}

export class LoginDto {
  @IsEmail() email!: string;
  @IsString() @MinLength(10) password!: string;
}

export class SwitchOrganizationDto {
  @IsUUID() organizationId!: string;
}
