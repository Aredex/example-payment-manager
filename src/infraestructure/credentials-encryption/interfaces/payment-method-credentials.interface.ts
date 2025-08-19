export interface PaymentMethodCredentials {
  service: string;
  authentication: {
    oauth?: {
      clientId: string;
      clientSecret: string;
      scope: string;
    };
    api?: {
      key: string;
    };
    pki?: {
      privateKey: string;
      publicKey: string;
    };
  };
  configuration: Record<string, any>;
}

export interface NequiCredentials extends PaymentMethodCredentials {
  service: 'NEQUI';
  authentication: {
    oauth: {
      clientId: string;
      clientSecret: string;
      scope: string;
    };
    api: {
      key: string;
    };
  };
  configuration: {
    codeId: string;
  };
}

export interface KushkyCredentials extends PaymentMethodCredentials {
  service: 'KUSHKY';
  authentication: {
    api: {
      key: string;
    };
  };
  configuration: {
    privateMerchantId: string;
  };
}

export interface InstapagosCredentials extends PaymentMethodCredentials {
  service: 'INSTAPAGOS';
  authentication: {
    pki: {
      privateKey: string;
      publicKey: string;
    };
  };
  configuration: {
    documentNumber: string;
    bankCode: string;
    bankAccountNumber: string;
    bankName: string;
  };
}

export type SpecificPaymentMethodCredentials =
  | NequiCredentials
  | KushkyCredentials
  | InstapagosCredentials;
