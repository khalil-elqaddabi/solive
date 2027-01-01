/** Jest in ESM mode: the project and NestJS 12 are ESM ("type": "module",
 * nodenext, ".js" import extensions). ts-jest compiles TypeScript to ESM;
 * a custom resolver maps "./x.js" imports to the "./x.ts" sources.
 * Test scripts run Jest through node --experimental-vm-modules. */
module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: '.',
  testRegex: 'src/.*\\.spec\\.ts$',
  extensionsToTreatAsEsm: ['.ts'],
  transform: {
    '^.+\\.ts$': ['ts-jest', {
      useESM: true,
      tsconfig: {
        module: 'nodenext',
        moduleResolution: 'nodenext',
        target: 'ES2022',
        experimentalDecorators: true,
        emitDecoratorMetadata: true,
        esModuleInterop: true,
        strict: true,
        strictPropertyInitialization: false,
        skipLibCheck: true,
      },
    }],
  },
  resolver: '<rootDir>/test/jest-resolver.cjs',
  testEnvironment: 'node',
  collectCoverageFrom: ['src/**/*.ts', '!src/main.ts', '!src/seed.ts'],
  coverageDirectory: './coverage',
};
