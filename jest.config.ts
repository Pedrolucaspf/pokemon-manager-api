import type { Config } from 'jest';

const config: Config = {
  // 1. Motor de compilação TS sob demanda para os testes
  preset: 'ts-jest',
  testEnvironment: 'node',

  // 2. Onde procurar arquivos de teste
  roots: ['<rootDir>/src', '<rootDir>/tests'],
  testMatch: [
    '**/*.spec.ts', // Padrão unitário (especificação de comportamento)
    '**/*.test.ts', // Padrão integração / E2E
  ],

  // 3. Limpeza automática de espiões e mocks antes de cada teste
  clearMocks: true,

  // 4. Mapeamento dos Path Aliases idêntico ao tsconfig.json
  moduleNameMapper: {
    '^(\\.{1,2}/.*)\\.js$': '$1',
    '^@domain/(.*)$': '<rootDir>/src/domain/$1',
    '^@application/(.*)$': '<rootDir>/src/application/$1',
    '^@infrastructure/(.*)$': '<rootDir>/src/infrastructure/$1',
    '^@main/(.*)$': '<rootDir>/src/main/$1',
    '^@tests/(.*)$': '<rootDir>/tests/$1',
  },

  // 5. Cobertura de Código (Code Coverage)
  collectCoverageFrom: [
    'src/domain/**/*.ts',
    'src/application/useCases/**/*.ts',
    '!src/**/*.d.ts',
    '!src/**/index.ts',
  ],
  coverageDirectory: 'coverage',
  coverageReporters: ['text-summary', 'lcov', 'html'],
  coverageThreshold: {
    global: {
      branches: 80,
      functions: 80,
      lines: 80,
      statements: 80,
    },
  },

  forceExit: true,

  // No ambiente de CI (GitHub Actions), roda 1 worker por vez para não conflitar o banco de testes
  ...(process.env.CI ? { maxWorkers: 1 } : {}),
};

export default config;
