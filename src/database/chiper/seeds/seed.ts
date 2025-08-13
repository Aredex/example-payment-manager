import chiperDataSource from '../../connections/chiper.datasource';
import { ChiperLogger, ErrorNameEnum } from '../../../shared/logger/logger';
import { Logger } from '@chiper-inc/logging-chiper';

// Inicializar el logger correctamente
Logger.init({
  projectId: '',
  service: '',
  version: '0.0.1',
});

async function runSeeds() {
  const logger = new ChiperLogger('ChiperSeeds');

  try {
    // Inicializar la conexión
    await chiperDataSource.initialize();
    logger.info({
      message: 'Conexión a la base de datos chiper inicializada',
      functionName: 'runSeeds',
    });

    // Aquí puedes agregar tus seeds
    // Ejemplo:
    // await chiperDataSource.manager.save(Entity, { ... });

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
    if (chiperDataSource.isInitialized) {
      await chiperDataSource.destroy();
      logger.info({
        message: 'Conexión a la base de datos cerrada',
        functionName: 'runSeeds',
      });
    }
  }
}

void runSeeds();
