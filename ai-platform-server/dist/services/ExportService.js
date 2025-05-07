"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportService = void 0;
const NewExportService_1 = require("./NewExportService");
class ExportService {
    constructor() {
        this.newExportService = new NewExportService_1.NewExportService();
    }
    async exportToWord(company, recommendations, res) {
        await this.newExportService.exportToWord(company, recommendations, res);
    }
    async exportToPPT(company, recommendations, res) {
        await this.newExportService.exportToPPT(company, recommendations, res);
    }
}
exports.ExportService = ExportService;
//# sourceMappingURL=ExportService.js.map