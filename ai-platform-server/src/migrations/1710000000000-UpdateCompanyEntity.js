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
exports.UpdateCompanyEntity1710000000000 = void 0;
class UpdateCompanyEntity1710000000000 {
    up(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`
            ALTER TABLE "company" 
            ALTER COLUMN "businessPainPoints" TYPE text[] USING "businessPainPoints"::text[],
            ALTER COLUMN "aiDigitalNeeds" TYPE text[] USING "aiDigitalNeeds"::text[],
            ALTER COLUMN "parsedFiles" TYPE jsonb USING "parsedFiles"::jsonb,
            ALTER COLUMN "dataQuality" TYPE jsonb USING "dataQuality"::jsonb
        `);
        });
    }
    down(queryRunner) {
        return __awaiter(this, void 0, void 0, function* () {
            yield queryRunner.query(`
            ALTER TABLE "company" 
            ALTER COLUMN "businessPainPoints" TYPE text USING "businessPainPoints"::text,
            ALTER COLUMN "aiDigitalNeeds" TYPE text USING "aiDigitalNeeds"::text,
            ALTER COLUMN "parsedFiles" TYPE text USING "parsedFiles"::text,
            ALTER COLUMN "dataQuality" TYPE text USING "dataQuality"::text
        `);
        });
    }
}
exports.UpdateCompanyEntity1710000000000 = UpdateCompanyEntity1710000000000;
