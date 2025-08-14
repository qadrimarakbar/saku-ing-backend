import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, Index } from 'typeorm';
import { Question } from './question.entity';

@Entity('word_translations')
export class WordTranslation {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    question_id: number;

    @ManyToOne(() => Question, question => question.wordTranslations, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'question_id' })
    question: Question;

    @Index()
    @Column()
    english_word: string;

    @Column()
    indonesian_translation: string;

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}
