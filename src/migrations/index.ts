import * as migration_20261226_184245_inicial from './20261226_184245_inicial';
import * as migration_20261226_191937_blob from './20261226_191937_blob';
import * as migration_20261226_192118_blob_exportaciones from './20261226_192118_blob_exportaciones';

export const migrations = [
  {
    up: migration_20261226_184245_inicial.up,
    down: migration_20261226_184245_inicial.down,
    name: '20261226_184245_inicial',
  },
  {
    up: migration_20261226_191937_blob.up,
    down: migration_20261226_191937_blob.down,
    name: '20261226_191937_blob',
  },
  {
    up: migration_20261226_192118_blob_exportaciones.up,
    down: migration_20261226_192118_blob_exportaciones.down,
    name: '20261226_192118_blob_exportaciones'
  },
];
