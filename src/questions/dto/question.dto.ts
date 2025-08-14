import { IsString, IsArray, ValidateNested, IsNotEmpty, IsNumber, IsPositive } from 'class-validator';
import { Type } from 'class-transformer';

class WordByWordDto {
    @IsString()
    @IsNotEmpty()
    english_word: string;

    @IsString()
    @IsNotEmpty()
    indonesian_translation: string;
}

export class CreateQuestionDto {
    @IsNumber()
    @IsPositive()
    theme_id: number;

    @IsString()
    @IsNotEmpty()
    level: string;

    @IsString()
    @IsNotEmpty()
    english: string;

    @IsString()
    @IsNotEmpty()
    indonesia: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => WordByWordDto)
    word_by_word: WordByWordDto[];
}

export class CreateBatchQuestionsDto {
    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => CreateQuestionDto)
    questions: CreateQuestionDto[];
}

export class UpdateQuestionDto {
    @IsNumber()
    @IsPositive()
    theme_id?: number;

    @IsString()
    level?: string;

    @IsString()
    english?: string;

    @IsString()
    indonesia?: string;

    @IsArray()
    @ValidateNested({ each: true })
    @Type(() => WordByWordDto)
    word_by_word?: WordByWordDto[];
}
