import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Question } from './question.entity';
import { WordTranslation } from './word-translation.entity';
import { CreateQuestionDto, UpdateQuestionDto, CreateBatchQuestionsDto } from './dto/question.dto';

@Injectable()
export class QuestionsService {
    constructor(
        @InjectRepository(Question)
        private questionsRepository: Repository<Question>,
        @InjectRepository(WordTranslation)
        private wordTranslationsRepository: Repository<WordTranslation>,
    ) { }

    async create(createQuestionDto: CreateQuestionDto | CreateQuestionDto[]): Promise<Question | Question[] | { created_questions: Question[], error_questions: string[] }> {
        // If input is an array, use batch creation
        if (Array.isArray(createQuestionDto)) {
            return await this.createBatch({ questions: createQuestionDto });
        }

        // Single question creation (existing logic)
        const { word_by_word, ...questionData } = createQuestionDto;

        // Validate english text for uniqueness
        const existingQuestion = await this.questionsRepository.findOne({
            where: { english: questionData.english }
        });

        if (existingQuestion) {
            throw new BadRequestException(`English text "${questionData.english}" already exists in another question`);
        }

        // Validate word_by_word for duplicate english_words if provided
        if (word_by_word && word_by_word.length > 0) {
            // Check for duplicate english_words within the same question
            const wordCounts = new Map();
            for (const word of word_by_word) {
                const count = wordCounts.get(word.english_word) || 0;
                wordCounts.set(word.english_word, count + 1);
                if (count >= 1) {
                    throw new BadRequestException(`Duplicate English word "${word.english_word}" found within the same question`);
                }
            }
        }

        // Create question first
        const question = this.questionsRepository.create(questionData);
        const savedQuestion = await this.questionsRepository.save(question);

        // Create word translations
        if (word_by_word && word_by_word.length > 0) {
            const wordTranslations = word_by_word.map(word =>
                this.wordTranslationsRepository.create({
                    question_id: savedQuestion.id,
                    english_word: word.english_word,
                    indonesian_translation: word.indonesian_translation,
                })
            );
            await this.wordTranslationsRepository.save(wordTranslations);
        }

        // Return question with word translations
        return await this.findOne(savedQuestion.id);
    }

    async createBatch(createBatchQuestionsDto: CreateBatchQuestionsDto): Promise<{ created_questions: Question[], error_questions: string[] }> {
        const { questions } = createBatchQuestionsDto;
        const createdQuestions: Question[] = [];
        const errorQuestions: string[] = [];
        const validQuestions: CreateQuestionDto[] = [];

        // Validate all questions first before creating any
        for (let i = 0; i < questions.length; i++) {
            const questionData = questions[i];
            let hasError = false;

            // Validate english text for uniqueness
            const existingQuestion = await this.questionsRepository.findOne({
                where: { english: questionData.english }
            });

            if (existingQuestion) {
                errorQuestions.push(questionData.english);
                hasError = true;
            }

            // Check for duplicates within the batch
            if (!hasError) {
                const duplicateInBatch = questions.find((q, index) =>
                    index !== i && q.english === questionData.english
                );
                if (duplicateInBatch) {
                    errorQuestions.push(questionData.english);
                    hasError = true;
                }
            }

            // console.log(`hasError for question "${questionData.english}":`, hasError);

            // Validate word_by_word for duplicate english_words if provided
            if (!hasError && questionData.word_by_word && questionData.word_by_word.length > 0) {
                // Check for duplicate english_words within the same question
                const wordCounts = new Map();
                for (const word of questionData.word_by_word) {
                    const count = wordCounts.get(word.english_word) || 0;
                    wordCounts.set(word.english_word, count + 1);
                    if (count >= 1) {
                        errorQuestions.push(questionData.english);
                        hasError = true;
                        break;
                    }
                }
            }

            // If no errors, add to valid questions
            if (!hasError) {
                validQuestions.push(questionData);
            }
        }

        // console.log('Valid questions:', validQuestions);

        // Create all valid questions
        for (const questionData of validQuestions) {
            const { word_by_word, ...questionInfo } = questionData;

            // Create question first
            const question = this.questionsRepository.create(questionInfo);
            const savedQuestion = await this.questionsRepository.save(question);

            // Create word translations
            if (word_by_word && word_by_word.length > 0) {
                const wordTranslations = word_by_word.map(word =>
                    this.wordTranslationsRepository.create({
                        question_id: savedQuestion.id,
                        english_word: word.english_word,
                        indonesian_translation: word.indonesian_translation,
                    })
                );
                await this.wordTranslationsRepository.save(wordTranslations);
            }

            createdQuestions.push(savedQuestion);
        }

        // Return all created questions with their word translations
        const questionsWithTranslations = await Promise.all(
            createdQuestions.map(question => this.findOne(question.id))
        );

        return {
            created_questions: questionsWithTranslations,
            error_questions: errorQuestions
        };
    }

    async findAll(page: number = 1, limit: number = 10, theme?: string, level?: string, search?: string): Promise<{ questions: Question[], total: number, page: number, limit: number }> {
        const query = this.questionsRepository.createQueryBuilder('question')
            .leftJoinAndSelect('question.theme', 'theme')
            .leftJoinAndSelect('question.wordTranslations', 'wordTranslations');

        if (theme) {
            query.andWhere('theme.id = :theme', { theme });
        }

        if (level) {
            query.andWhere('question.level = :level', { level });
        }

        // console.log('Search:', search);
        if (search) {
            query.andWhere('question.english LIKE :search', { search: `%${search}%` });
        }

        const [questions, total] = await query
            .skip((page - 1) * limit)
            .take(limit)
            .orderBy('question.created_at', 'DESC')
            .getManyAndCount();

        return {
            questions,
            total,
            page,
            limit
        };
    }

    async findOne(id: number): Promise<Question> {
        const question = await this.questionsRepository.findOne({
            where: { id },
            relations: ['wordTranslations']
        });

        if (!question) {
            throw new NotFoundException(`Question with ID ${id} not found`);
        }

        return question;
    }

    async update(id: number, updateQuestionDto: UpdateQuestionDto): Promise<Question> {
        const question = await this.findOne(id);
        const { word_by_word, ...questionData } = updateQuestionDto;

        // Validate english text for uniqueness if provided
        if (questionData.english) {
            const existingQuestion = await this.questionsRepository.findOne({
                where: { english: questionData.english }
            });

            if (existingQuestion && existingQuestion.id !== id) {
                throw new BadRequestException(`English text "${questionData.english}" already exists in another question`);
            }
        }

        // Validate word_by_word for duplicate english_words if provided
        if (word_by_word && word_by_word.length > 0) {
            // Check for duplicate english_words within the same question
            const wordCounts = new Map();
            for (const word of word_by_word) {
                const count = wordCounts.get(word.english_word) || 0;
                wordCounts.set(word.english_word, count + 1);
                if (count >= 1) {
                    throw new BadRequestException(`Duplicate English word "${word.english_word}" found within the same question`);
                }
            }
        }

        // Update question data
        Object.assign(question, questionData);
        await this.questionsRepository.save(question);

        // Update word translations if provided
        if (word_by_word !== undefined) {
            // Remove existing word translations
            await this.wordTranslationsRepository.delete({ question_id: id });

            // Create new word translations
            if (word_by_word.length > 0) {
                const wordTranslations = word_by_word.map(word =>
                    this.wordTranslationsRepository.create({
                        question_id: id,
                        english_word: word.english_word,
                        indonesian_translation: word.indonesian_translation,
                    })
                );
                await this.wordTranslationsRepository.save(wordTranslations);
            }
        }

        // Return updated question with word translations
        return await this.findOne(id);
    }

    async remove(id: number): Promise<void> {
        const question = await this.findOne(id);
        await this.questionsRepository.remove(question);
    }

    async findByTheme(theme: string): Promise<Question[]> {
        return await this.questionsRepository.find({
            where: {
                theme: { name: theme }
            },
            relations: ['theme', 'wordTranslations']
        });
    }

    async findByThemeId(themeId: number): Promise<Question[]> {
        return await this.questionsRepository.find({
            where: { theme_id: themeId },
            relations: ['theme', 'wordTranslations']
        });
    }

    async findByLevel(level: string): Promise<Question[]> {
        return await this.questionsRepository.find({
            where: { level },
            relations: ['wordTranslations']
        });
    }

    async findWordTranslationsByEnglishWord(englishWord: string): Promise<WordTranslation[]> {
        return await this.wordTranslationsRepository.find({
            where: { english_word: englishWord },
            relations: ['question']
        });
    }
}
