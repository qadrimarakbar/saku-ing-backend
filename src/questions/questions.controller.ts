import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    Query,
    ParseIntPipe,
    UseGuards
} from '@nestjs/common';
import { QuestionsService } from './questions.service';
import { CreateQuestionDto, UpdateQuestionDto, CreateBatchQuestionsDto } from './dto/question.dto';
import { JwtAuthGuard } from '../auth/auth.guard';

@Controller('questions')
@UseGuards(JwtAuthGuard)
export class QuestionsController {
    constructor(private readonly questionsService: QuestionsService) { }

    @Post()
    create(@Body() createQuestionDto: CreateQuestionDto | CreateQuestionDto[]) {
        return this.questionsService.create(createQuestionDto);
    }

    @Post('batch')
    createBatch(@Body() createBatchQuestionsDto: CreateBatchQuestionsDto) {
        return this.questionsService.createBatch(createBatchQuestionsDto);
    }

    @Get()
    findAll(
        @Query('page') page: number = 1,
        @Query('limit') limit: number = 10,
        @Query('theme') theme?: string,
        @Query('level') level?: string,
        @Query('search') search?: string,
    ) {
        return this.questionsService.findAll(+page, +limit, theme, level, search);
    }

    @Get('theme/:theme')
    findByTheme(@Param('theme') theme: string) {
        return this.questionsService.findByTheme(theme);
    }

    @Get('theme-id/:themeId')
    findByThemeId(@Param('themeId', ParseIntPipe) themeId: number) {
        return this.questionsService.findByThemeId(themeId);
    }

    @Get('level/:level')
    findByLevel(@Param('level') level: string) {
        return this.questionsService.findByLevel(level);
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.questionsService.findOne(id);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateQuestionDto: UpdateQuestionDto
    ) {
        return this.questionsService.update(id, updateQuestionDto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.questionsService.remove(id);
    }
}
