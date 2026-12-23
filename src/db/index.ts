import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as tables from "../../drizzle/schema";
import * as relations from "../../drizzle/relations";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL!,
});

export const schema = { ...tables, ...relations };

export const db = drizzle({ client: pool, schema });
