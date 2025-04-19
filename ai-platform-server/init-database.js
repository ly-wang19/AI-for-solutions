const { Client } = require('pg');

// 使用Render的完整主机名
const connectionString = 'postgresql://ai_platform_tpm2_user:R0BxT3i17Nsr0Y9r8U9UhJSepw75xemK@dpg-d01kcubuibrs73at87pg-a.oregon-postgres.render.com/ai_platform_tpm2';

const client = new Client({
  connectionString,
  ssl: { rejectUnauthorized: false }
});

async function initDatabase() {
  try {
    console.log('正在连接数据库...');
    await client.connect();
    console.log('数据库连接成功！');
    
    // 创建必要的表
    console.log('创建公司表...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS companies (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        description TEXT,
        industry VARCHAR(255),
        size VARCHAR(255),
        employee_count INTEGER,
        location VARCHAR(255),
        founded VARCHAR(255),
        founder JSONB NOT NULL DEFAULT '{"name":"", "background":"", "views":[]}',
        executives JSONB NOT NULL DEFAULT '[]',
        website VARCHAR(255),
        business_pain_points TEXT[],
        ai_digital_needs TEXT[],
        parsed_files JSONB,
        knowledge_fragments TEXT,
        data_quality JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('创建AI推荐表...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS ai_recommendations (
        id VARCHAR(255) PRIMARY KEY,
        recommendation_id VARCHAR(255) NOT NULL,
        scenario VARCHAR(255) NOT NULL,
        solution TEXT NOT NULL,
        benefits TEXT[],
        implementation TEXT NOT NULL,
        predicted_impact JSONB NOT NULL,
        confidence FLOAT NOT NULL,
        feedback JSONB,
        company_id INTEGER REFERENCES companies(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    console.log('创建TypeORM元数据表...');
    await client.query(`
      CREATE TABLE IF NOT EXISTS typeorm_metadata (
        type VARCHAR(255) NOT NULL,
        name VARCHAR(255) NOT NULL,
        value TEXT NOT NULL
      );
    `);
    
    // 为TypeORM添加实体元数据信息
    console.log('添加TypeORM元数据信息...');
    await client.query(`
      INSERT INTO typeorm_metadata (type, name, value)
      VALUES ('ENTITY_SCHEMA', 'Company', 'companies')
      ON CONFLICT DO NOTHING;
    `);
    
    await client.query(`
      INSERT INTO typeorm_metadata (type, name, value)
      VALUES ('ENTITY_SCHEMA', 'AIRecommendation', 'ai_recommendations')
      ON CONFLICT DO NOTHING;
    `);
    
    console.log('数据库初始化完成！');

    // 验证表创建成功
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
    
  } catch (error) {
    console.error('数据库初始化失败:', error.message);
  } finally {
    await client.end();
    console.log('数据库连接已关闭');
  }
}

initDatabase(); 