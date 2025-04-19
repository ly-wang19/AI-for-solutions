"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIRecommendation = void 0;
const typeorm_1 = require("typeorm");
const Company_1 = require("./Company");
let AIRecommendation = class AIRecommendation {
};
exports.AIRecommendation = AIRecommendation;
__decorate([
    (0, typeorm_1.PrimaryColumn)({ type: 'varchar', length: 255, nullable: false }),
    __metadata("design:type", String)
], AIRecommendation.prototype, "id", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: false }),
    __metadata("design:type", String)
], AIRecommendation.prototype, "recommendationId", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: false }),
    __metadata("design:type", String)
], AIRecommendation.prototype, "scenario", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: false }),
    __metadata("design:type", String)
], AIRecommendation.prototype, "solution", void 0);
__decorate([
    (0, typeorm_1.Column)('simple-array'),
    __metadata("design:type", Array)
], AIRecommendation.prototype, "benefits", void 0);
__decorate([
    (0, typeorm_1.Column)({ type: 'text', nullable: false }),
    __metadata("design:type", String)
], AIRecommendation.prototype, "implementation", void 0);
__decorate([
    (0, typeorm_1.Column)('json'),
    __metadata("design:type", Object)
], AIRecommendation.prototype, "predictedImpact", void 0);
__decorate([
    (0, typeorm_1.Column)('float'),
    __metadata("design:type", Number)
], AIRecommendation.prototype, "confidence", void 0);
__decorate([
    (0, typeorm_1.Column)('json', { nullable: true }),
    __metadata("design:type", Object)
], AIRecommendation.prototype, "feedback", void 0);
__decorate([
    (0, typeorm_1.ManyToOne)(() => Company_1.Company, company => company.recommendations, { onDelete: 'CASCADE' }),
    __metadata("design:type", Company_1.Company)
], AIRecommendation.prototype, "company", void 0);
__decorate([
    (0, typeorm_1.CreateDateColumn)(),
    __metadata("design:type", Date)
], AIRecommendation.prototype, "createdAt", void 0);
__decorate([
    (0, typeorm_1.UpdateDateColumn)(),
    __metadata("design:type", Date)
], AIRecommendation.prototype, "updatedAt", void 0);
exports.AIRecommendation = AIRecommendation = __decorate([
    (0, typeorm_1.Entity)('ai_recommendations')
], AIRecommendation);
//# sourceMappingURL=AIRecommendation.js.map