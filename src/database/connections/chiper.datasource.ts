import { DataSource } from 'typeorm';
import { getConnectionConfig } from '../../ormconfig';

const chiperDataSource = new DataSource(getConnectionConfig('chiper'));

export default chiperDataSource;
