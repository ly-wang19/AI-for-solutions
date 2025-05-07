"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateCompanyEntity1710000000000 = void 0;
class UpdateCompanyEntity1710000000000 {
    async up(queryRunner) {
        await queryRunner.query(`
            ALTER TABLE "company" 
            ALTER COLUMN "businessPainPoints" TYPE text[] USING "businessPainPoints"::text[],
            ALTER COLUMN "aiDigitalNeeds" TYPE text[] USING "aiDigitalNeeds"::text[],
            ALTER COLUMN "parsedFiles" TYPE jsonb USING "parsedFiles"::jsonb,
            ALTER COLUMN "dataQuality" TYPE jsonb USING "dataQuality"::jsonb
        `);
    }
    async down(queryRunner) {
        await queryRunner.query(`
            ALTER TABLE "company" 
            ALTER COLUMN "businessPainPoints" TYPE text USING "businessPainPoints"::text,
            ALTER COLUMN "aiDigitalNeeds" TYPE text USING "aiDigitalNeeds"::text,
            ALTER COLUMN "parsedFiles" TYPE text USING "parsedFiles"::text,
            ALTER COLUMN "dataQuality" TYPE text USING "dataQuality"::text
        `);
    }
}
exports.UpdateCompanyEntity1710000000000 = UpdateCompanyEntity1710000000000;
//# sourceMappingURL=1710000000000-UpdateCompanyEntity.js.map