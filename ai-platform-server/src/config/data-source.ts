import { DataSource } from "typeorm";
import { Company } from "../entities/Company";
import { AIRecommendation } from "../entities/AIRecommendation";
import * as dotenv from "dotenv";

dotenv.config();

export const AppDataSource = new DataSource({
    type: "mysql",
    host: process.env.DB_HOST || "localhost",
    port: parseInt(process.env.DB_PORT || "3306"),
    username: process.env.DB_USERNAME || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_DATABASE || "ai_platform",
    synchronize: true,
    // dropSchema: true,
    logging: true,
    entities: [Company, AIRecommendation],
    migrations: ["src/migrations/*.ts"],
    subscribers: [],
}); 