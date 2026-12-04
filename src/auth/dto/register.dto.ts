import { IsEmail, IsString, MaxLength, MinLength } 
  from 'class-validator';

    export class RegisterDto {
        @IsString()
        @MinLength(3)
        nama: string;

        @IsEmail()
        email: string;

        @IsString()
        @MinLength(8)
        @MaxLength(72)
        password: string;
    }