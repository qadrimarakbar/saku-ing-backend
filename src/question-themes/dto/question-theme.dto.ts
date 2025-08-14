import { IsString, IsNotEmpty, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateQuestionThemeDto {
    @IsString()
    @IsNotEmpty()
    name: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    sort_number?: number;
}

export class UpdateQuestionThemeDto {
    @IsString()
    name?: string;

    @IsOptional()
    @IsNumber()
    @Min(0)
    sort_number?: number;
}
