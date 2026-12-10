import { defineConfig } from 'vitest/config';

export default defineConfig({
    test: {
        env: {
            DB_PATH: ':memory:',
            ENABLE_V3: 'true',
        },
    },
});
