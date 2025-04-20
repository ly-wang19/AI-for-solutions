import { AppDataSource } from "./config/data-source";
import { Company } from "./entities/Company";
import { AIRecommendation } from "./entities/AIRecommendation";

// 初始化数据库连接并检查实体结构
async function testDatabaseConnection() {
    try {
        // 初始化数据源
        await AppDataSource.initialize();
        console.log("数据库连接成功！");

        // 获取所有表信息
        const tables = await AppDataSource.query(`
            SELECT tablename AS table_name 
            FROM pg_catalog.pg_tables
            WHERE schemaname = 'public'
        `);
        
        console.log("\n数据库中的表:");
        tables.forEach((table: any) => {
            console.log(`- ${table.table_name}`);
        });

        // 获取Company表结构
        try {
            const companyColumns = await AppDataSource.query(`
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = 'companies'
            `);
            
            console.log("\nCompany表结构:");
            companyColumns.forEach((column: any) => {
                console.log(`- ${column.column_name}: ${column.data_type}`);
            });
        } catch (error) {
            console.error("获取Company表结构失败:", error);
        }

        // 获取AIRecommendation表结构
        try {
            const recColumns = await AppDataSource.query(`
                SELECT column_name, data_type 
                FROM information_schema.columns 
                WHERE table_name = 'ai_recommendations'
            `);
            
            console.log("\nAIRecommendation表结构:");
            recColumns.forEach((column: any) => {
                console.log(`- ${column.column_name}: ${column.data_type}`);
            });
        } catch (error) {
            console.error("获取AIRecommendation表结构失败:", error);
        }

        // 测试读取公司数据
        try {
            const companies = await AppDataSource.query(`
                SELECT id, name, description, industry
                FROM companies
                LIMIT 5
            `);
            console.log("\n公司数据 (最多显示5个):");
            console.log(JSON.stringify(companies, null, 2));
        } catch (error) {
            console.error("读取公司数据失败:", error);
        }

        // 测试读取推荐数据
        try {
            const recommendations = await AppDataSource.query(`
                SELECT id, recommendation_id, scenario, solution
                FROM ai_recommendations
                LIMIT 5
            `);
            console.log("\n推荐数据 (最多显示5个):");
            console.log(JSON.stringify(recommendations, null, 2));
        } catch (error) {
            console.error("读取推荐数据失败:", error);
        }

        // 关闭数据库连接
        await AppDataSource.destroy();
        console.log("\n数据库连接已关闭");

    } catch (error) {
        console.error("数据库连接或查询失败:", error);
    }
}

// 执行测试
testDatabaseConnection().then(() => {
    console.log("测试完成");
}).catch(error => {
    console.error("测试过程中发生错误:", error);
}); 