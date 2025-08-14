import {
    Controller,
    Get,
    Post,
    Body,
    Patch,
    Param,
    Delete,
    ParseIntPipe,
    UseGuards
} from '@nestjs/common';
import { QuestionThemesService } from './question-themes.service';
import { CreateQuestionThemeDto, UpdateQuestionThemeDto } from './dto/question-theme.dto';
import { JwtAuthGuard } from '../auth/auth.guard';

@Controller('question-themes')
@UseGuards(JwtAuthGuard)
export class QuestionThemesController {
    constructor(private readonly questionThemesService: QuestionThemesService) { }

    @Post()
    create(@Body() createQuestionThemeDto: CreateQuestionThemeDto) {
        return this.questionThemesService.create(createQuestionThemeDto);
    }

    @Get()
    findAll() {
        return this.questionThemesService.findAll();
    }

    @Get(':id')
    findOne(@Param('id', ParseIntPipe) id: number) {
        return this.questionThemesService.findOne(id);
    }

    @Get('name/:name')
    findByName(@Param('name') name: string) {
        return this.questionThemesService.findByName(name);
    }

    @Patch(':id')
    update(
        @Param('id', ParseIntPipe) id: number,
        @Body() updateQuestionThemeDto: UpdateQuestionThemeDto
    ) {
        return this.questionThemesService.update(id, updateQuestionThemeDto);
    }

    @Delete(':id')
    remove(@Param('id', ParseIntPipe) id: number) {
        return this.questionThemesService.remove(id);
    }
}
