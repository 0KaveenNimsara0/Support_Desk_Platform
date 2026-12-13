import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'cypress';

const frontendDirectory = dirname(fileURLToPath(import.meta.url));
const testServerUrl = 'http://127.0.0.1:5174';
let ownedServer;

async function ensureTestServer() {
  try {
    const response = await fetch(testServerUrl);
    if (response.ok) return;
  } catch {
    // Start the configured Vite server if nothing is listening yet.
  }

  const viteCli = resolve(frontendDirectory, 'node_modules', 'vite', 'bin', 'vite.js');
  ownedServer = spawn(process.execPath, [
    viteCli,
    '--host', '127.0.0.1',
    '--port', '5174',
    '--strictPort',
    '--bypass-lock',
  ], {
    cwd: frontendDirectory,
    stdio: 'inherit',
  });

  let startupError;
  ownedServer.once('error', error => { startupError = error; });
  const stopOwnedServer = () => {
    if (ownedServer && ownedServer.exitCode === null && ownedServer.signalCode === null) {
      ownedServer.kill();
    }
  };
  process.once('exit', stopOwnedServer);

  const deadline = Date.now() + 60000;
  let lastConnectionError;
  while (Date.now() < deadline) {
    if (startupError) throw new Error(`Unable to start the Cypress Vite server: ${startupError.message}`);
    if (ownedServer.exitCode !== null || ownedServer.signalCode !== null) {
      throw new Error('The Cypress Vite server exited before becoming ready.');
    }
    try {
      const response = await fetch(testServerUrl);
      if (response.ok) return;
      lastConnectionError = new Error(`Vite returned HTTP ${response.status}.`);
    } catch (error) {
      lastConnectionError = error;
    }
    await new Promise(resolveDelay => setTimeout(resolveDelay, 300));
  }

  stopOwnedServer();
  throw new Error(`Timed out waiting for the Cypress Vite server at ${testServerUrl}: ${lastConnectionError instanceof Error ? lastConnectionError.message : 'no response'}`);
}

export default defineConfig({
  e2e: {
    baseUrl: testServerUrl,
    specPattern: 'cypress/e2e/**/*.cy.js',
    supportFile: 'cypress/support/e2e.js',
    setupNodeEvents: async () => {
      await ensureTestServer();
    },
  },
  viewportWidth: 1280,
  viewportHeight: 900,
  video: false,
  screenshotOnRunFailure: true,
  retries: 0,
});
