import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateCompanyEntity1710000000000 implements MigrationInterface {
    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "company" 
            ALTER COLUMN "businessPainPoints" TYPE text[] USING "businessPainPoints"::text[],
            ALTER COLUMN "aiDigitalNeeds" TYPE text[] USING "aiDigitalNeeds"::text[],
            ALTER COLUMN "parsedFiles" TYPE jsonb USING "parsedFiles"::jsonb,
            ALTER COLUMN "dataQuality" TYPE jsonb USING "dataQuality"::jsonb
        `);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`
            ALTER TABLE "company" 
            ALTER COLUMN "businessPainPoints" TYPE text USING "businessPainPoints"::text,
            ALTER COLUMN "aiDigitalNeeds" TYPE text USING "aiDigitalNeeds"::text,
            ALTER COLUMN "parsedFiles" TYPE text USING "parsedFiles"::text,
            ALTER COLUMN "dataQuality" TYPE text USING "dataQuality"::text
        `);
    }
} 