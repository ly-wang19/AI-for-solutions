import pg from 'pg';
const { Client } = pg;

async function testConnection() {
  const client = new Client({
    connectionString: 'postgresql://ai_platform_tpm2_user:R0BxT3i17Nsr0Y9r8U9UhJSepw75xemK@dpg-d01kcubuibrs73at87pg-a.oregon-postgres.render.com/ai_platform_tpm2',
    ssl: {
      rejectUnauthorized: false // 在生产环境中不要使用这个选项
    }
  });

  try {
    await client.connect();
    console.log('数据库连接成功!');
    
    const tablesResult = await client.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
    `);
    
    console.log('数据库表:');
    tablesResult.rows.forEach(row => {
      console.log(`- ${row.table_name}`);
    });
    
    const companiesResult = await client.query('SELECT COUNT(*) FROM companies');
    console.log(`companies表中的记录数: ${companiesResult.rows[0].count}`);
    
    const aiRecommendationsResult = await client.query('SELECT COUNT(*) FROM ai_recommendations');
    console.log(`ai_recommendations表中的记录数: ${aiRecommendationsResult.rows[0].count}`);

  } catch (err) {
    console.error('数据库连接或查询错误:', err);
  } finally {
    await client.end();
  }
}

testConnection(); 