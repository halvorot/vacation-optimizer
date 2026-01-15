import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';
import '@testing-library/react/dont-cleanup-after-each';

// Cleanup after each test
afterEach(() => {
  cleanup();
});
