const { Client } = require('pg');

// 使用Render的完整主机名
const connectionString = 'postgresql://ai_platform_tpm2_user:R0BxT3i17Nsr0Y9r8U9UhJSepw75xemK@dpg-d01kcubuibrs73at87pg-a.oregon-postgres.render.com/ai_platform_tpm2';

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

async function testConnection() {
  try {
    console.log('正在连接数据库...');
    await client.connect();
    console.log('数据库连接成功！');
    
    // 检查数据表
    const tablesQuery = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `);
    
    console.log('数据库中的表:');
    tablesQuery.rows.forEach(row => {
      console.log(` - ${row.table_name}`);
    });
    
    // 查询实体元数据
    if (tablesQuery.rows.find(row => row.table_name === 'companies')) {
      const companiesQuery = await client.query('SELECT COUNT(*) FROM companies;');
      console.log(`公司表中有 ${companiesQuery.rows[0].count} 条记录`);
      
      // 检查公司表结构
      const companyColumnsQuery = await client.query(`
        SELECT column_name, data_type 
        FROM information_schema.columns 
        WHERE table_name = 'companies';
      `);
      console.log('公司表结构:');
      companyColumnsQuery.rows.forEach(row => {
        console.log(` - ${row.column_name}: ${row.data_type}`);
      });
    }
    
    if (tablesQuery.rows.find(row => row.table_name === 'ai_recommendations')) {
      const recommendationsQuery = await client.query('SELECT COUNT(*) FROM ai_recommendations;');
      console.log(`推荐表中有 ${recommendationsQuery.rows[0].count} 条记录`);
    }
    
    // 检查typeorm_metadata表
    if (tablesQuery.rows.find(row => row.table_name === 'typeorm_metadata')) {
      const metadataQuery = await client.query('SELECT * FROM typeorm_metadata;');
      console.log('TypeORM元数据:');
      metadataQuery.rows.forEach(row => {
        console.log(` - 类型: ${row.type}, 名称: ${row.name}, 值: ${row.value}`);
      });
    }
    
  } catch (error) {
    console.error('数据库连接失败:', error.message);
  } finally {
    await client.end();
    console.log('数据库连接已关闭');
  }
}

testConnection(); 