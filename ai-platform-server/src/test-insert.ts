import { AppDataSource } from "./config/data-source";
import { v4 as uuidv4 } from 'uuid';

// 测试向数据库插入数据
async function testDataInsertion() {
    try {
        // 初始化数据源
        await AppDataSource.initialize();
        console.log("数据库连接成功！");

        // 使用原生SQL插入公司数据
        const companyId = Math.floor(Math.random() * 10000); // 随机ID用于测试
        const companyName = "测试公司" + companyId;
        
        const companyInsertResult = await AppDataSource.query(`
            INSERT INTO companies (
                name, description, industry, size, employee_count, location, founded, 
                founder, executives, website, business_pain_points, ai_digital_needs, 
                parsed_files, knowledge_fragments, data_quality, created_at, updated_at
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, NOW(), NOW()
            ) RETURNING id
        `, [
            companyName, // name
            "这是一个测试公司", // description
            "科技", // industry
            "中型", // size
            500, // employee_count
            "北京", // location
            "2023", // founded
            JSON.stringify({ // founder
                name: "测试创始人",
                background: "测试背景",
                views: []
            }),
            JSON.stringify([ // executives
                {
                    name: "测试高管1",
                    position: "CEO",
                    views: []
                }
            ]),
            "https://example.com", // website
            '{效率低,成本高}', // business_pain_points - PostgreSQL数组格式
            '{自动化,数据分析}', // ai_digital_needs - PostgreSQL数组格式
            JSON.stringify({}), // parsed_files
            "测试知识片段", // knowledge_fragments
            JSON.stringify({ // data_quality
                score: 0.8,
                issues: []
            })
        ]);
        
        console.log("公司插入结果:", companyInsertResult);
        const companyId_DB = companyInsertResult[0].id;
        console.log("公司保存成功, ID:", companyId_DB);

        // 生成推荐ID
        const recId = uuidv4();
        const recIdShort = "TEST-REC-" + companyId;
        
        // 插入推荐数据
        const recInsertResult = await AppDataSource.query(`
            INSERT INTO ai_recommendations (
                id, recommendation_id, scenario, solution, benefits, implementation,
                predicted_impact, confidence, feedback, company_id, created_at, updated_at
            ) VALUES (
                $1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW()
            ) RETURNING id, recommendation_id
        `, [
            recId, // id
            recIdShort, // recommendation_id
            "测试场景", // scenario
            "测试解决方案", // solution
            '{收益1,收益2}', // benefits - PostgreSQL数组格式
            "测试实施步骤", // implementation
            JSON.stringify({ // predicted_impact
                efficiency: 0.3,
                costReduction: 0.2,
                roiMonths: 6
            }),
            0.85, // confidence
            JSON.stringify({ // feedback
                timestamp: Date.now()
            }),
            companyId_DB // company_id
        ]);
        
        console.log("推荐插入结果:", recInsertResult);
        console.log("推荐保存成功, ID:", recInsertResult[0].id);

        // 查询一下我们刚刚创建的数据
        console.log("\n验证插入的数据:");
        
        // 查询公司
        const companies = await AppDataSource.query(`
            SELECT id, name, description 
            FROM companies 
            WHERE id = $1
        `, [companyId_DB]);
        console.log("查询到的公司:", companies);
        
        // 查询推荐
        const recommendations = await AppDataSource.query(`
            SELECT id, recommendation_id, scenario, solution 
            FROM ai_recommendations 
            WHERE company_id = $1
        `, [companyId_DB]);
        console.log("查询到的推荐:", recommendations);

        // 关闭数据库连接
        await AppDataSource.destroy();
        console.log("\n数据库连接已关闭");

    } catch (error) {
        console.error("测试过程中发生错误:", error);
    }
}

// 执行测试
testDataInsertion().then(() => {
    console.log("测试完成");
}).catch(error => {
    console.error("测试过程中发生错误:", error);
}); 