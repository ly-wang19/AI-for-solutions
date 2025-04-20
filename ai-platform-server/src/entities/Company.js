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
exports.Company = void 0;
const typeorm_1 = require("typeorm");
const AIRecommendation_1 = require("./AIRecommendation");
let Company = (() => {
    let _classDecorators = [(0, typeorm_1.Entity)('companies')];
    let _classDescriptor;
    let _classExtraInitializers = [];
    let _classThis;
    let _id_decorators;
    let _id_initializers = [];
    let _id_extraInitializers = [];
    let _name_decorators;
    let _name_initializers = [];
    let _name_extraInitializers = [];
    let _description_decorators;
    let _description_initializers = [];
    let _description_extraInitializers = [];
    let _industry_decorators;
    let _industry_initializers = [];
    let _industry_extraInitializers = [];
    let _size_decorators;
    let _size_initializers = [];
    let _size_extraInitializers = [];
    let _employeeCount_decorators;
    let _employeeCount_initializers = [];
    let _employeeCount_extraInitializers = [];
    let _location_decorators;
    let _location_initializers = [];
    let _location_extraInitializers = [];
    let _founded_decorators;
    let _founded_initializers = [];
    let _founded_extraInitializers = [];
    let _founder_decorators;
    let _founder_initializers = [];
    let _founder_extraInitializers = [];
    let _executives_decorators;
    let _executives_initializers = [];
    let _executives_extraInitializers = [];
    let _website_decorators;
    let _website_initializers = [];
    let _website_extraInitializers = [];
    let _businessPainPoints_decorators;
    let _businessPainPoints_initializers = [];
    let _businessPainPoints_extraInitializers = [];
    let _aiDigitalNeeds_decorators;
    let _aiDigitalNeeds_initializers = [];
    let _aiDigitalNeeds_extraInitializers = [];
    let _parsedFiles_decorators;
    let _parsedFiles_initializers = [];
    let _parsedFiles_extraInitializers = [];
    let _knowledgeFragments_decorators;
    let _knowledgeFragments_initializers = [];
    let _knowledgeFragments_extraInitializers = [];
    let _dataQuality_decorators;
    let _dataQuality_initializers = [];
    let _dataQuality_extraInitializers = [];
    let _recommendations_decorators;
    let _recommendations_initializers = [];
    let _recommendations_extraInitializers = [];
    let _createdAt_decorators;
    let _createdAt_initializers = [];
    let _createdAt_extraInitializers = [];
    let _updatedAt_decorators;
    let _updatedAt_initializers = [];
    let _updatedAt_extraInitializers = [];
    var Company = _classThis = class {
        constructor() {
            this.id = __runInitializers(this, _id_initializers, void 0);
            this.name = (__runInitializers(this, _id_extraInitializers), __runInitializers(this, _name_initializers, void 0));
            this.description = (__runInitializers(this, _name_extraInitializers), __runInitializers(this, _description_initializers, void 0));
            this.industry = (__runInitializers(this, _description_extraInitializers), __runInitializers(this, _industry_initializers, void 0));
            this.size = (__runInitializers(this, _industry_extraInitializers), __runInitializers(this, _size_initializers, void 0));
            this.employeeCount = (__runInitializers(this, _size_extraInitializers), __runInitializers(this, _employeeCount_initializers, void 0));
            this.location = (__runInitializers(this, _employeeCount_extraInitializers), __runInitializers(this, _location_initializers, void 0));
            this.founded = (__runInitializers(this, _location_extraInitializers), __runInitializers(this, _founded_initializers, void 0));
            this.founder = (__runInitializers(this, _founded_extraInitializers), __runInitializers(this, _founder_initializers, void 0));
            this.executives = (__runInitializers(this, _founder_extraInitializers), __runInitializers(this, _executives_initializers, void 0));
            this.website = (__runInitializers(this, _executives_extraInitializers), __runInitializers(this, _website_initializers, void 0));
            this.businessPainPoints = (__runInitializers(this, _website_extraInitializers), __runInitializers(this, _businessPainPoints_initializers, void 0));
            this.aiDigitalNeeds = (__runInitializers(this, _businessPainPoints_extraInitializers), __runInitializers(this, _aiDigitalNeeds_initializers, void 0));
            this.parsedFiles = (__runInitializers(this, _aiDigitalNeeds_extraInitializers), __runInitializers(this, _parsedFiles_initializers, void 0));
            this.knowledgeFragments = (__runInitializers(this, _parsedFiles_extraInitializers), __runInitializers(this, _knowledgeFragments_initializers, void 0));
            this.dataQuality = (__runInitializers(this, _knowledgeFragments_extraInitializers), __runInitializers(this, _dataQuality_initializers, void 0));
            this.recommendations = (__runInitializers(this, _dataQuality_extraInitializers), __runInitializers(this, _recommendations_initializers, void 0));
            this.createdAt = (__runInitializers(this, _recommendations_extraInitializers), __runInitializers(this, _createdAt_initializers, void 0));
            this.updatedAt = (__runInitializers(this, _createdAt_extraInitializers), __runInitializers(this, _updatedAt_initializers, void 0));
            __runInitializers(this, _updatedAt_extraInitializers);
            this.founder = {
                name: '',
                background: '',
                views: []
            };
            this.executives = [];
        }
    };
    __setFunctionName(_classThis, "Company");
    (() => {
        const _metadata = typeof Symbol === "function" && Symbol.metadata ? Object.create(null) : void 0;
        _id_decorators = [(0, typeorm_1.PrimaryGeneratedColumn)()];
        _name_decorators = [(0, typeorm_1.Column)()];
        _description_decorators = [(0, typeorm_1.Column)({ nullable: true })];
        _industry_decorators = [(0, typeorm_1.Column)({ nullable: true })];
        _size_decorators = [(0, typeorm_1.Column)({ nullable: true })];
        _employeeCount_decorators = [(0, typeorm_1.Column)({ nullable: true })];
        _location_decorators = [(0, typeorm_1.Column)({ nullable: true })];
        _founded_decorators = [(0, typeorm_1.Column)({ nullable: true })];
        _founder_decorators = [(0, typeorm_1.Column)('json')];
        _executives_decorators = [(0, typeorm_1.Column)('json')];
        _website_decorators = [(0, typeorm_1.Column)({ nullable: true })];
        _businessPainPoints_decorators = [(0, typeorm_1.Column)('simple-array', { nullable: true })];
        _aiDigitalNeeds_decorators = [(0, typeorm_1.Column)('simple-array', { nullable: true })];
        _parsedFiles_decorators = [(0, typeorm_1.Column)('simple-json', { nullable: true })];
        _knowledgeFragments_decorators = [(0, typeorm_1.Column)({ type: 'text', nullable: true })];
        _dataQuality_decorators = [(0, typeorm_1.Column)('simple-json', { nullable: true })];
        _recommendations_decorators = [(0, typeorm_1.OneToMany)(() => AIRecommendation_1.AIRecommendation, recommendation => recommendation.company)];
        _createdAt_decorators = [(0, typeorm_1.CreateDateColumn)()];
        _updatedAt_decorators = [(0, typeorm_1.UpdateDateColumn)()];
        __esDecorate(null, null, _id_decorators, { kind: "field", name: "id", static: false, private: false, access: { has: obj => "id" in obj, get: obj => obj.id, set: (obj, value) => { obj.id = value; } }, metadata: _metadata }, _id_initializers, _id_extraInitializers);
        __esDecorate(null, null, _name_decorators, { kind: "field", name: "name", static: false, private: false, access: { has: obj => "name" in obj, get: obj => obj.name, set: (obj, value) => { obj.name = value; } }, metadata: _metadata }, _name_initializers, _name_extraInitializers);
        __esDecorate(null, null, _description_decorators, { kind: "field", name: "description", static: false, private: false, access: { has: obj => "description" in obj, get: obj => obj.description, set: (obj, value) => { obj.description = value; } }, metadata: _metadata }, _description_initializers, _description_extraInitializers);
        __esDecorate(null, null, _industry_decorators, { kind: "field", name: "industry", static: false, private: false, access: { has: obj => "industry" in obj, get: obj => obj.industry, set: (obj, value) => { obj.industry = value; } }, metadata: _metadata }, _industry_initializers, _industry_extraInitializers);
        __esDecorate(null, null, _size_decorators, { kind: "field", name: "size", static: false, private: false, access: { has: obj => "size" in obj, get: obj => obj.size, set: (obj, value) => { obj.size = value; } }, metadata: _metadata }, _size_initializers, _size_extraInitializers);
        __esDecorate(null, null, _employeeCount_decorators, { kind: "field", name: "employeeCount", static: false, private: false, access: { has: obj => "employeeCount" in obj, get: obj => obj.employeeCount, set: (obj, value) => { obj.employeeCount = value; } }, metadata: _metadata }, _employeeCount_initializers, _employeeCount_extraInitializers);
        __esDecorate(null, null, _location_decorators, { kind: "field", name: "location", static: false, private: false, access: { has: obj => "location" in obj, get: obj => obj.location, set: (obj, value) => { obj.location = value; } }, metadata: _metadata }, _location_initializers, _location_extraInitializers);
        __esDecorate(null, null, _founded_decorators, { kind: "field", name: "founded", static: false, private: false, access: { has: obj => "founded" in obj, get: obj => obj.founded, set: (obj, value) => { obj.founded = value; } }, metadata: _metadata }, _founded_initializers, _founded_extraInitializers);
        __esDecorate(null, null, _founder_decorators, { kind: "field", name: "founder", static: false, private: false, access: { has: obj => "founder" in obj, get: obj => obj.founder, set: (obj, value) => { obj.founder = value; } }, metadata: _metadata }, _founder_initializers, _founder_extraInitializers);
        __esDecorate(null, null, _executives_decorators, { kind: "field", name: "executives", static: false, private: false, access: { has: obj => "executives" in obj, get: obj => obj.executives, set: (obj, value) => { obj.executives = value; } }, metadata: _metadata }, _executives_initializers, _executives_extraInitializers);
        __esDecorate(null, null, _website_decorators, { kind: "field", name: "website", static: false, private: false, access: { has: obj => "website" in obj, get: obj => obj.website, set: (obj, value) => { obj.website = value; } }, metadata: _metadata }, _website_initializers, _website_extraInitializers);
        __esDecorate(null, null, _businessPainPoints_decorators, { kind: "field", name: "businessPainPoints", static: false, private: false, access: { has: obj => "businessPainPoints" in obj, get: obj => obj.businessPainPoints, set: (obj, value) => { obj.businessPainPoints = value; } }, metadata: _metadata }, _businessPainPoints_initializers, _businessPainPoints_extraInitializers);
        __esDecorate(null, null, _aiDigitalNeeds_decorators, { kind: "field", name: "aiDigitalNeeds", static: false, private: false, access: { has: obj => "aiDigitalNeeds" in obj, get: obj => obj.aiDigitalNeeds, set: (obj, value) => { obj.aiDigitalNeeds = value; } }, metadata: _metadata }, _aiDigitalNeeds_initializers, _aiDigitalNeeds_extraInitializers);
        __esDecorate(null, null, _parsedFiles_decorators, { kind: "field", name: "parsedFiles", static: false, private: false, access: { has: obj => "parsedFiles" in obj, get: obj => obj.parsedFiles, set: (obj, value) => { obj.parsedFiles = value; } }, metadata: _metadata }, _parsedFiles_initializers, _parsedFiles_extraInitializers);
        __esDecorate(null, null, _knowledgeFragments_decorators, { kind: "field", name: "knowledgeFragments", static: false, private: false, access: { has: obj => "knowledgeFragments" in obj, get: obj => obj.knowledgeFragments, set: (obj, value) => { obj.knowledgeFragments = value; } }, metadata: _metadata }, _knowledgeFragments_initializers, _knowledgeFragments_extraInitializers);
        __esDecorate(null, null, _dataQuality_decorators, { kind: "field", name: "dataQuality", static: false, private: false, access: { has: obj => "dataQuality" in obj, get: obj => obj.dataQuality, set: (obj, value) => { obj.dataQuality = value; } }, metadata: _metadata }, _dataQuality_initializers, _dataQuality_extraInitializers);
        __esDecorate(null, null, _recommendations_decorators, { kind: "field", name: "recommendations", static: false, private: false, access: { has: obj => "recommendations" in obj, get: obj => obj.recommendations, set: (obj, value) => { obj.recommendations = value; } }, metadata: _metadata }, _recommendations_initializers, _recommendations_extraInitializers);
        __esDecorate(null, null, _createdAt_decorators, { kind: "field", name: "createdAt", static: false, private: false, access: { has: obj => "createdAt" in obj, get: obj => obj.createdAt, set: (obj, value) => { obj.createdAt = value; } }, metadata: _metadata }, _createdAt_initializers, _createdAt_extraInitializers);
        __esDecorate(null, null, _updatedAt_decorators, { kind: "field", name: "updatedAt", static: false, private: false, access: { has: obj => "updatedAt" in obj, get: obj => obj.updatedAt, set: (obj, value) => { obj.updatedAt = value; } }, metadata: _metadata }, _updatedAt_initializers, _updatedAt_extraInitializers);
        __esDecorate(null, _classDescriptor = { value: _classThis }, _classDecorators, { kind: "class", name: _classThis.name, metadata: _metadata }, null, _classExtraInitializers);
        Company = _classThis = _classDescriptor.value;
        if (_metadata) Object.defineProperty(_classThis, Symbol.metadata, { enumerable: true, configurable: true, writable: true, value: _metadata });
        __runInitializers(_classThis, _classExtraInitializers);
    })();
    return Company = _classThis;
})();
exports.Company = Company;
