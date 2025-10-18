module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',
  testRegex: '.*\\.(spec|e2e-spec)\\.ts$',
  collectCoverageFrom: [
    'src/**/*.(t|j)s',
  ],
  coverageDirectory: './coverage',
  moduleNameMapper: {
    '^@/features/(.*)$': '<rootDir>/src/features/$1',
    '^@/repository/(.*)$': '<rootDir>/src/repository/$1',
    '^@/repository$': '<rootDir>/src/repository',
    '^@/shared/(.*)$': '<rootDir>/src/shared/$1',
    '^@/shared$': '<rootDir>/src/shared',
  },
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  moduleFileExtensions: ['js', 'json', 'ts'],
};
