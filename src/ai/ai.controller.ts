import { Controller, Post, Body, UseGuards, Logger } from '@nestjs/common';
import { AiService } from './ai.service';
import { GenerateRequestDto } from './dto/generate-request.dto';
import { JwtAuthGuard } from '../auth/auth.guard';

@Controller('generate-request')
@UseGuards(JwtAuthGuard)
export class AiController {
  private readonly logger = new Logger(AiController.name);

  constructor(private readonly aiService: AiService) {}

  @Post()
  async generateQuestions(@Body() generateRequestDto: GenerateRequestDto) {
    this.logger.log(
      `Received generate request for theme: "${generateRequestDto.theme}", level: "${generateRequestDto.level}"`,
    );

    try {
      const result = await this.aiService.generateQuestions(generateRequestDto);
      this.logger.log(`Successfully processed generate request for theme: "${generateRequestDto.theme}"`);
      return result;
    } catch (error) {
      this.logger.error(`Failed to process generate request: ${error.message}`, error.stack);
      throw error;
    }
  }

  @Post('new')
  async generateNewQuestions(@Body() dataRequest: { theme: string; level: string }) {
    try {
      const result = await this.aiService.generateNewQuestions();
      return result;
    } catch (error) {
      this.logger.error(`Failed to process generate request: ${error.message}`, error.stack);
      throw error;
    }
  }
}
