import * as migration_20261226_184245_inicial from './20261226_184245_inicial';

export const migrations = [
  {
    up: migration_20261226_184245_inicial.up,
    down: migration_20261226_184245_inicial.down,
    name: '20261226_184245_inicial'
  },
];
