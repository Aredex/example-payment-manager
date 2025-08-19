import { DataSource } from 'typeorm';
import { getConnectionConfig } from '../../ormconfig';

const paygateDataSource = new DataSource(getConnectionConfig('paygate'));

export default paygateDataSource;
