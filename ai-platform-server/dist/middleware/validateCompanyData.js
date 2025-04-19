"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateCompanyData = void 0;
const validateCompanyData = (req, res, next) => {
    const companyData = req.body;
    // 验证必填字段
    if (!companyData.name) {
        return res.status(400).json({ error: '公司名称不能为空' });
    }
    // 验证数据类型
    if (companyData.employeeCount && typeof companyData.employeeCount !== 'number') {
        return res.status(400).json({ error: '员工人数必须是数字' });
    }
    // 验证JSON字段
    try {
        if (companyData.founder) {
            JSON.stringify(companyData.founder);
        }
        if (companyData.executives) {
            JSON.stringify(companyData.executives);
        }
        if (companyData.parsedFiles) {
            JSON.stringify(companyData.parsedFiles);
        }
        if (companyData.dataQuality) {
            JSON.stringify(companyData.dataQuality);
        }
    }
    catch (error) {
        return res.status(400).json({ error: 'JSON数据格式错误' });
    }
    // 验证数组字段
    if (companyData.businessPainPoints && !Array.isArray(companyData.businessPainPoints)) {
        return res.status(400).json({ error: '业务痛点必须是数组' });
    }
    if (companyData.aiDigitalNeeds && !Array.isArray(companyData.aiDigitalNeeds)) {
        return res.status(400).json({ error: 'AI需求必须是数组' });
    }
    next();
};
exports.validateCompanyData = validateCompanyData;
//# sourceMappingURL=validateCompanyData.js.map