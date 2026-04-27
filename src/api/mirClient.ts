import { MockMirClient } from './mockMirClient';
import { RustMirServerClient } from './rustMirServerClient';
import type { MirClient } from './types';

const serverUrl = import.meta.env.VITE_MIR_SERVER_URL as string | undefined;

export const mirClient: MirClient = serverUrl
  ? new RustMirServerClient(serverUrl.replace(/\/$/, ''))
  : new MockMirClient();

export const mirClientMode = serverUrl ? 'rust-server' : 'mock';
