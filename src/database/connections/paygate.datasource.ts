import { DataSource } from 'typeorm';
import { getConnectionConfig } from '../../ormconfig';

const pricingDataSource = new DataSource(getConnectionConfig('paygate'));

export default pricingDataSource;
