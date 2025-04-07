import { Entity, PrimaryColumn, Column, ManyToOne, CreateDateColumn, UpdateDateColumn } from 'typeorm';
import { Company } from './Company';

@Entity('ai_recommendations')
export class AIRecommendation {
  @PrimaryColumn({ type: 'varchar', length: 255, nullable: false })
  id!: string;

  @Column({ type: 'varchar', length: 255, nullable: false })
  recommendationId!: string;

  @Column({ type: 'varchar', length: 255, nullable: false })
  scenario!: string;

  @Column({ type: 'text', nullable: false })
  solution!: string;

  @Column('simple-array')
  benefits!: string[];

  @Column({ type: 'text', nullable: false })
  implementation!: string;

  @Column('json')
  predictedImpact!: {
    efficiency: number;
    costReduction: number;
    roiMonths: number;
  };

  @Column('float')
  confidence!: number;

  @Column('json', { nullable: true })
  feedback?: {
    rating?: number;
    comments?: string;
    timestamp: number;
  };

  @ManyToOne(() => Company, company => company.recommendations, { onDelete: 'CASCADE' })
  company!: Company;

  @CreateDateColumn()
  createdAt!: Date;

  @UpdateDateColumn()
  updatedAt!: Date;
}
