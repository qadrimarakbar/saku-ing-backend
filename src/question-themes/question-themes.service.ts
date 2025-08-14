import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { QuestionTheme } from './question-theme.entity';
import { CreateQuestionThemeDto, UpdateQuestionThemeDto } from './dto/question-theme.dto';

@Injectable()
export class QuestionThemesService {
    constructor(
        @InjectRepository(QuestionTheme)
        private questionThemesRepository: Repository<QuestionTheme>,
    ) { }

    async create(createQuestionThemeDto: CreateQuestionThemeDto): Promise<QuestionTheme> {
        const theme = this.questionThemesRepository.create(createQuestionThemeDto);
        return await this.questionThemesRepository.save(theme);
    }

    async findAll(): Promise<QuestionTheme[]> {
        return await this.questionThemesRepository.find({
            order: { sort_number: 'ASC' }
        });
    }

    async findOne(id: number): Promise<QuestionTheme> {
        const theme = await this.questionThemesRepository.findOne({
            where: { id },
            relations: ['questions']
        });

        if (!theme) {
            throw new NotFoundException(`Question theme with ID ${id} not found`);
        }

        return theme;
    }

    async findByName(name: string): Promise<QuestionTheme> {
        const theme = await this.questionThemesRepository.findOne({
            where: { name }
        });

        if (!theme) {
            throw new NotFoundException(`Question theme with name ${name} not found`);
        }

        return theme;
    }

    async update(id: number, updateQuestionThemeDto: UpdateQuestionThemeDto): Promise<QuestionTheme> {
        const theme = await this.findOne(id);

        Object.assign(theme, updateQuestionThemeDto);

        return await this.questionThemesRepository.save(theme);
    }

    async remove(id: number): Promise<void> {
        const theme = await this.findOne(id);
        await this.questionThemesRepository.remove(theme);
    }
}
