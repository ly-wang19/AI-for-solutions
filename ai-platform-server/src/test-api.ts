import { AppDataSource } from "./config/data-source";
import { Company } from "./entities/Company";
import { AIRecommendation } from "./entities/AIRecommendation";

// 模拟API行为，测试数据库查询
async function testApiOperations() {
    try {
        // 初始化数据源
        await AppDataSource.initialize();
        console.log("数据库连接成功！");

        // 1. 模拟查询公司列表API
        console.log("\n测试获取公司列表:");
        const companies = await AppDataSource.query(`
            SELECT id, name, description, industry
            FROM companies
            LIMIT 10
        `);
        console.log("公司列表:", JSON.stringify(companies, null, 2));

        // 2. 模拟根据名称查询公司API
        if (companies.length > 0) {
            const testCompanyName = companies[0].name;
            console.log(`\n测试根据名称查询公司: ${testCompanyName}`);
            
            const company = await AppDataSource.query(`
                SELECT * FROM companies
                WHERE name = $1
            `, [testCompanyName]);
            
            console.log("查询到的公司:", JSON.stringify(company, null, 2));
            
            // 3. 模拟查询公司推荐API
            if (company.length > 0) {
                const companyId = company[0].id;
                console.log(`\n测试获取公司(ID=${companyId})的推荐列表:`);
                
                const recommendations = await AppDataSource.query(`
                    SELECT id, recommendation_id, scenario, solution, benefits
                    FROM ai_recommendations
                    WHERE company_id = $1
                `, [companyId]);
                
                console.log("推荐列表:", JSON.stringify(recommendations, null, 2));
            }
        }

        // 4. 测试保存新推荐
        console.log("\n测试保存新推荐:");
        // 获取第一个公司的ID
        const firstCompany = await AppDataSource.query(`
            SELECT id FROM companies LIMIT 1
        `);
        
        if (firstCompany.length > 0) {
            const companyId = firstCompany[0].id;
            console.log(`使用公司ID: ${companyId}`);
            
            // 构造推荐数据
            const recommendations = [
                {
                    id: "test-" + Date.now(),
                    recommendationId: "API-TEST-" + Math.floor(Math.random() * 1000),
                    scenario: "API测试场景",
                    solution: "API测试解决方案",
                    benefits: '{API测试收益1,API测试收益2}',
                    implementation: "API测试实施步骤",
                    predictedImpact: JSON.stringify({
                        efficiency: 0.4,
                        costReduction: 0.3,
                        roiMonths: 5
                    }),
                    confidence: 0.9,
                    companyId
                }
            ];
            
            // 保存推荐
            for (const rec of recommendations) {
                await AppDataSource.query(`
                    INSERT INTO ai_recommendations (
                        id, recommendation_id, scenario, solution, benefits, implementation,
                        predicted_impact, confidence, company_id, created_at, updated_at
                    ) VALUES (
                        $1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW()
                    )
                `, [
                    rec.id,
                    rec.recommendationId,
                    rec.scenario,
                    rec.solution,
                    rec.benefits,
                    rec.implementation,
                    rec.predictedImpact,
                    rec.confidence,
                    rec.companyId
                ]);
            }
            
            console.log("保存成功，查询新推荐:");
            const newRecommendations = await AppDataSource.query(`
                SELECT id, recommendation_id, scenario, solution
                FROM ai_recommendations
                WHERE id = $1
            `, [recommendations[0].id]);
            
            console.log("新推荐:", JSON.stringify(newRecommendations, null, 2));
        }

        // 关闭数据库连接
        await AppDataSource.destroy();
        console.log("\n数据库连接已关闭");
    } catch (error) {
        console.error("测试过程中发生错误:", error);
    }
}

// 执行测试
testApiOperations().then(() => {
    console.log("测试完成");
}).catch(error => {
    console.error("测试过程中发生错误:", error);
}); 