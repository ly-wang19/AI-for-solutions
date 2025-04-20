"use strict";
var __esDecorate = (this && this.__esDecorate) || function (ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
    function accept(f) { if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected"); return f; }
    var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
    var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
    var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
    var _, done = false;
    for (var i = decorators.length - 1; i >= 0; i--) {
        var context = {};
        for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
        for (var p in contextIn.access) context.access[p] = contextIn.access[p];
        context.addInitializer = function (f) { if (done) throw new TypeError("Cannot add initializers after decoration has completed"); extraInitializers.push(accept(f || null)); };
        var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
        if (kind === "accessor") {
            if (result === void 0) continue;
            if (result === null || typeof result !== "object") throw new TypeError("Object expected");
            if (_ = accept(result.get)) descriptor.get = _;
            if (_ = accept(result.set)) descriptor.set = _;
            if (_ = accept(result.init)) initializers.unshift(_);
        }
        else if (_ = accept(result)) {
            if (kind === "field") initializers.unshift(_);
            else descriptor[key] = _;
        }
    }
    if (target) Object.defineProperty(target, contextIn.name, descriptor);
    done = true;
};
var __runInitializers = (this && this.__runInitializers) || function (thisArg, initializers, value) {
    var useValue = arguments.length > 2;
    for (var i = 0; i < initializers.length; i++) {
        value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
    }
    return useValue ? value : void 0;
};
var __setFunctionName = (this && this.__setFunctionName) || function (f, name, prefix) {
    if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
    return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AIRecommendation = void 0;
const typeorm_1 = require("typeorm");
const Company_1 = require("./Company");
let AIRecommendation = (() => {
    let _classDecorators = [(0, typeorm_1.Entity)('ai_recommendations')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _recommendationId_decorators;
    let _recommendationId_initializers = [];
    let _recommendationId_extraInitializers = [];
    let _scenario_decorators;
    let _scenario_initializers = [];
    let _scenario_extraInitializers = [];
    let _solution_decorators;
    let _solution_initializers = [];
    let _solution_extraInitializers = [];
    let _benefits_decorators;
    let _benefits_initializers = [];
    let _benefits_extraInitializers = [];
    let _implementation_decorators;
    let _implementation_initializers = [];
    let _implementation_extraInitializers = [];
    let _predictedImpact_decorators;
    let _predictedImpact_initializers = [];
    let _predictedImpact_extraInitializers = [];
    let _confidence_decorators;
    let _confidence_initializers = [];
    let _confidence_extraInitializers = [];
    let _feedback_decorators;
    let _feedback_initializers = [];
    let _feedback_extraInitializers = [];
    let _company_decorators;
    let _company_initializers = [];
    let _company_extraInitializers = [];
    let _createdAt_decorators;
    let _createdAt_initializers = [];
    let _createdAt_extraInitializers = [];
    let _updatedAt_decorators;
    let _updatedAt_initializers = [];
    let _updatedAt_extraInitializers = [];
    var AIRecommendation = _classThis = class {
        constructor() {
            this.id = __runInitializers(this, _id_initializers, void 0);
            this.recommendationId = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _recommendationId_initializers, void 0));
            this.scenario = (__runInitializers(this, _recommendationId_extraInitializers), __runInitializers(this, _scenario_initializers, void 0));
            this.solution = (__runInitializers(this, _scenario_extraInitializers), __runInitializers(this, _solution_initializers, void 0));
            this.benefits = (__runInitializers(this, _solution_extraInitializers), __runInitializers(this, _benefits_initializers, void 0));
            this.implementation = (__runInitializers(this, _benefits_extraInitializers), __runInitializers(this, _implementation_initializers, void 0));
            this.predictedImpact = (__runInitializers(this, _implementation_extraInitializers), __runInitializers(this, _predictedImpact_initializers, void 0));
            this.confidence = (__runInitializers(this, _predictedImpact_extraInitializers), __runInitializers(this, _confidence_initializers, void 0));
            this.feedback = (__runInitializers(this, _confidence_extraInitializers), __runInitializers(this, _feedback_initializers, void 0));
            this.company = (__runInitializers(this, _feedback_extraInitializers), __runInitializers(this, _company_initializers, void 0));
            this.createdAt = (__runInitializers(this, _company_extraInitializers), __runInitializers(this, _createdAt_initializers, void 0));
            this.updatedAt = (__runInitializers(this, _createdAt_extraInitializers), __runInitializers(this, _updatedAt_initializers, void 0));
            __runInitializers(this, _updatedAt_extraInitializers);
        }
    };
    __setFunctionName(_classThis, "AIRecommendation");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _id_decorators = [(0, typeorm_1.PrimaryColumn)({ type: 'varchar', length: 255, nullable: false })];
        _recommendationId_decorators = [(0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: false })];
        _scenario_decorators = [(0, typeorm_1.Column)({ type: 'varchar', length: 255, nullable: false })];
        _solution_decorators = [(0, typeorm_1.Column)({ type: 'text', nullable: false })];
        _benefits_decorators = [(0, typeorm_1.Column)('simple-array')];
        _implementation_decorators = [(0, typeorm_1.Column)({ type: 'text', nullable: false })];
        _predictedImpact_decorators = [(0, typeorm_1.Column)('json')];
        _confidence_decorators = [(0, typeorm_1.Column)('float')];
        _feedback_decorators = [(0, typeorm_1.Column)('json', { nullable: true })];
        _company_decorators = [(0, typeorm_1.ManyToOne)(() => Company_1.Company, company => company.recommendations, { onDelete: 'CASCADE' })];
        _createdAt_decorators = [(0, typeorm_1.CreateDateColumn)()];
        _updatedAt_decorators = [(0, typeorm_1.UpdateDateColumn)()];
        __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
        __esDecorate(null, null, _recommendationId_decorators, { kind: "field", name: "recommendationId", static: false, private: false, access: { has: obj => "recommendationId" in obj, get: obj => obj.recommendationId, set: (obj, value) => { obj.recommendationId = value; } }, metadata: _metadata }, _recommendationId_initializers, _recommendationId_extraInitializers);
        __esDecorate(null, null, _scenario_decorators, { kind: "field", name: "scenario", static: false, private: false, access: { has: obj => "scenario" in obj, get: obj => obj.scenario, set: (obj, value) => { obj.scenario = value; } }, metadata: _metadata }, _scenario_initializers, _scenario_extraInitializers);
        __esDecorate(null, null, _solution_decorators, { kind: "field", name: "solution", static: false, private: false, access: { has: obj => "solution" in obj, get: obj => obj.solution, set: (obj, value) => { obj.solution = value; } }, metadata: _metadata }, _solution_initializers, _solution_extraInitializers);
        __esDecorate(null, null, _benefits_decorators, { kind: "field", name: "benefits", static: false, private: false, access: { has: obj => "benefits" in obj, get: obj => obj.benefits, set: (obj, value) => { obj.benefits = value; } }, metadata: _metadata }, _benefits_initializers, _benefits_extraInitializers);
        __esDecorate(null, null, _implementation_decorators, { kind: "field", name: "implementation", static: false, private: false, access: { has: obj => "implementation" in obj, get: obj => obj.implementation, set: (obj, value) => { obj.implementation = value; } }, metadata: _metadata }, _implementation_initializers, _implementation_extraInitializers);
        __esDecorate(null, null, _predictedImpact_decorators, { kind: "field", name: "predictedImpact", static: false, private: false, access: { has: obj => "predictedImpact" in obj, get: obj => obj.predictedImpact, set: (obj, value) => { obj.predictedImpact = value; } }, metadata: _metadata }, _predictedImpact_initializers, _predictedImpact_extraInitializers);
        __esDecorate(null, null, _confidence_decorators, { kind: "field", name: "confidence", static: false, private: false, access: { has: obj => "confidence" in obj, get: obj => obj.confidence, set: (obj, value) => { obj.confidence = value; } }, metadata: _metadata }, _confidence_initializers, _confidence_extraInitializers);
        __esDecorate(null, null, _feedback_decorators, { kind: "field", name: "feedback", static: false, private: false, access: { has: obj => "feedback" in obj, get: obj => obj.feedback, set: (obj, value) => { obj.feedback = value; } }, metadata: _metadata }, _feedback_initializers, _feedback_extraInitializers);
        __esDecorate(null, null, _company_decorators, { kind: "field", name: "company", static: false, private: false, access: { has: obj => "company" in obj, get: obj => obj.company, set: (obj, value) => { obj.company = value; } }, metadata: _metadata }, _company_initializers, _company_extraInitializers);
        __esDecorate(null, null, _createdAt_decorators, { kind: "field", name: "createdAt", static: false, private: false, access: { has: obj => "createdAt" in obj, get: obj => obj.createdAt, set: (obj, value) => { obj.createdAt = value; } }, metadata: _metadata }, _createdAt_initializers, _createdAt_extraInitializers);
        __esDecorate(null, null, _updatedAt_decorators, { kind: "field", name: "updatedAt", static: false, private: false, access: { has: obj => "updatedAt" in obj, get: obj => obj.updatedAt, set: (obj, value) => { obj.updatedAt = value; } }, metadata: _metadata }, _updatedAt_initializers, _updatedAt_extraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        AIRecommendation = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return AIRecommendation = _classThis;
})();
exports.AIRecommendation = AIRecommendation;
