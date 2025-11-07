import { Client } from 'opensearch-js';
import { ConfigService } from '@nestjs/config';

export const createOpenSearchClient = (configService: ConfigService): Client => {
  const node = configService.get('OPENSEARCH_NODE') || 'http://localhost:9200';
  const username = configService.get('OPENSEARCH_USERNAME');
  const password = configService.get('OPENSEARCH_PASSWORD');

  const config: any = {
    node,
  };

  if (username && password) {
    config.auth = {
      username,
      password,
    };
  }

  return new Client(config);
};

