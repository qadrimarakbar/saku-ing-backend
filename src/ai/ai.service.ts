import { Injectable, BadRequestException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GenerateRequestDto } from './dto/generate-request.dto';

@Injectable()
export class AiService {
    private readonly logger = new Logger(AiService.name);
    private genAI: GoogleGenerativeAI;

    constructor(private configService: ConfigService) {
        const apiKey = this.configService.get<string>('GEMINI_API_KEY');

        if (!apiKey) {
            this.logger.error('Environment variable GEMINI_API_KEY is not set.');
            throw new Error('Environment variable GEMINI_API_KEY is not set.');
        }

        this.genAI = new GoogleGenerativeAI(apiKey);
        this.logger.log('Google Generative AI initialized successfully');
    }

    async generateQuestions(generateRequestDto: GenerateRequestDto) {
        const { theme, level, skips = [] } = generateRequestDto;

        this.logger.log(`Starting question generation for theme: "${theme}", level: "${level}", skips: ${skips.length} items`);

        if (!theme) {
            this.logger.error('Theme is empty');
            throw new BadRequestException('Tema tidak boleh kosong. Silakan berikan tema untuk aplikasi latihan bahasa Inggris.');
        }

        const model = this.genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
        this.logger.debug('Gemini model initialized: gemini-1.5-flash');

        let prompt = `
        Buatkan daftar frasa percakapan bahasa Inggris dan terjemahannya dalam bahasa Indonesia.

        Setiap frasa harus berorientasi pada tema '${theme}' dan cocok untuk level '${level}'.

        Pastikan outputnya adalah array JSON yang berisi setidaknya 5 objek unik.

        Jika ada frasa yang memerlukan placeholder nama, gunakan nama umum seperti 'John', 'Sarah', 'Alex', atau 'Maria' sebagai ganti placeholder seperti '[Name]'. Pastikan nama yang digunakan realistis untuk konteks.

        Hindari penggunaan simbol tanda baca khusus seperti titik koma (;), tanda kurung (()), kurung siku ([]), kurung kurawal ({}), atau tanda kutip ganda ("") di dalam teks frasa english dan indonesia. Hanya gunakan koma (,), titik (.), tanda tanya (?), atau tanda seru (!) jika diperlukan.

        Setiap objek harus memiliki struktur sebagai berikut:
        {
            "theme": "percakapan sesuai tema",
            "level": "menunjukkan level pembelajaran dalam bahasa Indonesia",
            "english": "Frasa dalam bahasa Inggris",
            "indonesia": "Terjemahan dalam bahasa Indonesia",
            "word_by_word": [
                {
                    "english_word": "kata_inggris_1",
                    "indonesian_translation": "terjemahan_indonesia_1"
                }
            ]
        }
        Pada bagian "word_by_word", pastikan setiap kata dari frasa bahasa Inggris dipecah menjadi entri terpisah dan semua kata tercakup. Setiap "english_word" harus berupa satu kata tunggal dari frasa bahasa Inggris. Jangan sertakan nama diri (misalnya, John, Sarah, Alex, Maria) sebagai entri dalam "word_by_word" karena terjemahannya sama dengan namanya sendiri. Terjemahkan setiap "english_word" ke dalam "indonesian_translation" secara individual.
        `;

        if (skips && skips.length > 0) {
            prompt += `\n\nHindari frasa berikut: ${skips.join(', ')}`;
            this.logger.debug(`Added ${skips.length} skip phrases to prompt`);
        }

        this.logger.debug('Prompt prepared, calling Gemini API...');

        try {
            const startTime = Date.now();
            const result = await model.generateContent({
                contents: [{ role: "user", parts: [{ text: prompt }] }],
                generationConfig: {
                    responseMimeType: 'application/json',
                },
            });

            const response = result.response;
            const jsonText = response.text();
            const endTime = Date.now();
            const duration = endTime - startTime;

            this.logger.log(`Gemini API call completed in ${duration}ms`);
            this.logger.debug(`Response length: ${jsonText.length} characters`);

            // Parse string JSON ke objek JavaScript
            const generatedQuestions = JSON.parse(jsonText);

            this.logger.log(`Successfully generated ${Array.isArray(generatedQuestions) ? generatedQuestions.length : 'unknown'} questions`);

            return {
                success: true,
                data: generatedQuestions,
                message: 'Questions generated successfully'
            };

        } catch (error) {
            this.logger.error(`Failed to generate questions: ${error.message}`, error.stack);

            throw new BadRequestException({
                success: false,
                message: 'Failed to generate questions',
                error: error.message
            });
        }
    }
}
