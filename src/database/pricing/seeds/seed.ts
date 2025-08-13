import pricingDataSource from '../../connections/paygate.datasource';
import { ChiperLogger, ErrorNameEnum } from '../../../shared/logger/logger';
import { Logger } from '@chiper-inc/logging-chiper';

// Inicializar el logger correctamente
Logger.init({
  projectId: '',
  service: '',
  version: '0.0.1',
});

async function runSeeds() {
  const logger = new ChiperLogger('PricingSeeds');

  try {
    // Inicializar la conexión
    await pricingDataSource.initialize();
    logger.info({
      message: 'Conexión a la base de datos pricing inicializada',
      functionName: 'runSeeds',
    });

    // Aquí puedes agregar tus seeds
    // Ejemplo:
    // await pricingDataSource.manager.save(Entity, { ... });

    logger.info({
      message: 'Seeds ejecutados correctamente',
      functionName: 'runSeeds',
    });
  } catch (error) {
    logger.error({
      message: 'Error al ejecutar los seeds',
      functionName: 'runSeeds',
      errorName: ErrorNameEnum.INTEGRATION_FAILURE,
      stack: error instanceof Error ? error.stack || '' : '',
      data: error,
    });
  } finally {
    // Cerrar la conexión
    if (pricingDataSource.isInitialized) {
      await pricingDataSource.destroy();
      logger.info({
        message: 'Conexión a la base de datos cerrada',
        functionName: 'runSeeds',
      });
    }
  }
}

void runSeeds();
