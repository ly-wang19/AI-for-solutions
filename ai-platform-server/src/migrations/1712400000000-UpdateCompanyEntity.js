"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UpdateCompanyEntity1712400000000 = void 0;
class UpdateCompanyEntity1712400000000 {
    constructor() {
        this.name = 'UpdateCompanyEntity1712400000000';
    }
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`ALTER TABLE "company" DROP COLUMN "founder"`);
            yield queryRunner.query(`ALTER TABLE "company" ADD "founder" jsonb NOT NULL DEFAULT '{"name":"","background":"","views":[]}'`);
            yield queryRunner.query(`ALTER TABLE "company" ADD "executives" jsonb NOT NULL DEFAULT '[]'`);
            yield queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "businessPainPoints" TYPE text[] USING "businessPainPoints"::text[]`);
            yield queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "aiDigitalNeeds" TYPE text[] USING "aiDigitalNeeds"::text[]`);
            yield queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "parsedFiles" TYPE jsonb USING "parsedFiles"::jsonb`);
            yield queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "dataQuality" TYPE jsonb USING "dataQuality"::jsonb`);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "dataQuality" TYPE json USING "dataQuality"::json`);
            yield queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "parsedFiles" TYPE json USING "parsedFiles"::json`);
            yield queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "aiDigitalNeeds" TYPE json USING "aiDigitalNeeds"::json`);
            yield queryRunner.query(`ALTER TABLE "company" ALTER COLUMN "businessPainPoints" TYPE json USING "businessPainPoints"::json`);
            yield queryRunner.query(`ALTER TABLE "company" DROP COLUMN "executives"`);
            yield queryRunner.query(`ALTER TABLE "company" DROP COLUMN "founder"`);
            yield queryRunner.query(`ALTER TABLE "company" ADD "founder" character varying`);
        });
    }
}
exports.UpdateCompanyEntity1712400000000 = UpdateCompanyEntity1712400000000;
