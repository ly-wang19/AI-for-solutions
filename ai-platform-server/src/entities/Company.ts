import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { AIRecommendation } from './AIRecommendation';

@Entity('companies')
export class Company {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ nullable: true })
  description?: string;

  @Column({ nullable: true })
  industry?: string;

  @Column({ nullable: true })
  size?: string;

  @Column({ nullable: true })
  employeeCount?: number;

  @Column({ nullable: true })
  location?: string;

  @Column({ nullable: true })
  founded?: string;

  @Column('json')
  founder!: {
    name: string;
    background: string;
    views: string[];
  };

  @Column('json')
  executives!: Array<{
    name: string;
    position: string;
    views: string[];
  }>;

  @Column({ nullable: true })
  website?: string;

  @Column('simple-array', { nullable: true })
  businessPainPoints?: string[];

  @Column('simple-array', { nullable: true })
  aiDigitalNeeds?: string[];

  @Column('simple-json', { nullable: true })
  parsedFiles?: Record<string, any>;

  @Column({ type: 'text', nullable: true })
  knowledgeFragments?: string;

  @Column('simple-json', { nullable: true })
  dataQuality?: {
    score: number;
    issues: string[];
  };

  @OneToMany(() => AIRecommendation, recommendation => recommendation.company)
  recommendations?: AIRecommendation[];

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;

  constructor() {
    this.founder = {
      name: '',
      background: '',
      views: []
    };
    this.executives = [];
  }
}
