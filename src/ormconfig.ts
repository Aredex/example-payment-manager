/* eslint-disable @typescript-eslint/no-unsafe-call */
import { DataSource, DataSourceOptions } from 'typeorm';

const dotenv = require('dotenv');
const path = require('path');

const srcPath = __dirname;
const envPath = path.resolve(srcPath, '../.env');
dotenv.config({ path: envPath });

const poolConnections: Record<string, DataSourceOptions> = {
  chiper: {
    name: 'chiper',
    type: 'mysql',
    host: process.env.DATABASE_HOST,
    port: Number(process.env.DATABASE_PORT),
    username: process.env.DATABASE_USER,
    password: process.env.DATABASE_PASSWORD,
    database: process.env.DATABASE_NAME,
    entities: [path.join(srcPath, 'database/chiper/**/*entity.{ts,js}')],
    migrations: [path.join(srcPath, 'database/chiper/migrations/*.{ts,js}')],
    migrationsTableName: 'CommonApiMigrations',
    synchronize: false,
    logging: process.env.DATABASE_LOG === 'yes',
  },
  pricing: {
    name: 'pricing',
    type: 'mysql',
    host: process.env.PRICING_DATABASE_HOST,
    port: Number(process.env.PRICING_DATABASE_PORT),
    username: process.env.PRICING_DATABASE_USER,
    password: process.env.PRICING_DATABASE_PASSWORD,
    database: process.env.PRICING_DATABASE_NAME,
    entities: [path.join(srcPath, 'database/pricing/**/*entity.{ts,js}')],
    migrations: [path.join(srcPath, 'database/pricing/migrations/*.{ts,js}')],
    migrationsTableName: 'CommonApiMigrations',
    synchronize: false,
    logging: process.env.DATABASE_LOG === 'yes',
  },
};

export const getConnectionConfig = (connectionName: string): DataSourceOptions =>
  poolConnections[connectionName];
