import { PatientEntity } from 'src/patient-details/entities/patient-data.entity';
import type { PostgresConnectionOptions } from 'typeorm/driver/postgres/PostgresConnectionOptions.js';

export const pgConfig: PostgresConnectionOptions = {
	type: 'postgres',
	url: 'postgresql://neondb_owner:npg_nDBeF9Paum2N@ep-proud-credit-adu3w851-pooler.c-2.us-east-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require',
	ssl: true, // 👈 important for Neon
	entities: [__dirname + '/**/*.entity{.ts,.js}'],
	synchronize: true,
};
