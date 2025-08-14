import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { QuestionTheme } from '../question-themes/question-theme.entity';
import { WordTranslation } from './word-translation.entity';

@Entity('questions')
export class Question {
    @PrimaryGeneratedColumn()
    id: number;

    @Column()
    theme_id: number;

    @ManyToOne(() => QuestionTheme, theme => theme.questions, { eager: true })
    @JoinColumn({ name: 'theme_id' })
    theme: QuestionTheme;

    @Column()
    level: string;

    @Column({ unique: true })
    english: string;

    @Column()
    indonesia: string;

    @OneToMany(() => WordTranslation, wordTranslation => wordTranslation.question, { cascade: true })
    wordTranslations: WordTranslation[];

    @CreateDateColumn()
    created_at: Date;

    @UpdateDateColumn()
    updated_at: Date;
}
