import { IsString, IsArray, IsNotEmpty, IsOptional } from 'class-validator';

export class GenerateRequestDto {
    @IsString()
    @IsNotEmpty()
    theme: string;

    @IsString()
    @IsNotEmpty()
    level: string;

    @IsArray()
    @IsOptional()
    skips?: string[];
}
