import { MigrationInterface, QueryRunner } from "typeorm";

export class UpdateCompanyEntity1712400000000 implements MigrationInterface {
    name = 'UpdateCompanyEntity1712400000000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "company" DROP COLUMN "founder"`);
        await queryRunner.query(`ALTER TABLE "company" ADD "founder" jsonb NOT NULL DEFAULT '{"name":"","background":"","views":[]}'`);
        await queryRunner.query(`ALTER TABLE "company" ADD "executives" jsonb NOT NULL DEFAULT '[]'`);
        await queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "businessPainPoints" TYPE text[] USING "businessPainPoints"::text[]`);
        await queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "aiDigitalNeeds" TYPE text[] USING "aiDigitalNeeds"::text[]`);
        await queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "parsedFiles" TYPE jsonb USING "parsedFiles"::jsonb`);
        await queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "dataQuality" TYPE jsonb USING "dataQuality"::jsonb`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "dataQuality" TYPE json USING "dataQuality"::json`);
        await queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "parsedFiles" TYPE json USING "parsedFiles"::json`);
        await queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "aiDigitalNeeds" TYPE json USING "aiDigitalNeeds"::json`);
        await queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "businessPainPoints" TYPE json USING "businessPainPoints"::json`);
        await queryRunner.query(`ALTER TABLE "company" DROP COLUMN "executives"`);
        await queryRunner.query(`ALTER TABLE "company" DROP COLUMN "founder"`);
        await queryRunner.query(`ALTER TABLE "company" ADD "founder" character varying`);
    }
} 