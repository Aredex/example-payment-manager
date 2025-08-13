export const isDev = (): boolean => {
  return process.env.NODE_ENV === 'development' || process.env.NODE_ENV === 'test';
};

export const isProduction = (): boolean => {
  return process.env.NODE_ENV === 'production';
};

export const isLocal = (): boolean => {
  return process.env.NODE_ENV === 'local';
};

export const isStaging = (): boolean => {
  return process.env.NODE_ENV === 'staging';
};

export enum EnvironmentEnum {
  DEVELOPMENT = 'development',
  STAGING = 'staging',
  PRODUCTION = 'production',
}

export enum EnvironmentPrefixesEnum {
  DEVELOPMENT = 'BETA',
  STAGING = 'STAG',
  PRODUCTION = 'PROD',
}
