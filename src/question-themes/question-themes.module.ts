import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { QuestionThemesService } from './question-themes.service';
import { QuestionThemesController } from './question-themes.controller';
import { QuestionTheme } from './question-theme.entity';

@Module({
    imports: [TypeOrmModule.forFeature([QuestionTheme])],
    controllers: [QuestionThemesController],
    providers: [QuestionThemesService],
    exports: [QuestionThemesService],
})
export class QuestionThemesModule { }
