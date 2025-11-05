const https = require('https');
const fs = require('fs');
const { spawn } = require('child_process');
const path = require('path');

const KARATE_VERSION = process.env.KARATE_VERSION || '1.4.0';
const KARATE_JAR = path.resolve(__dirname, '..', 'karate.jar');
const DOWNLOAD_URL = `https://github.com/karatelabs/karate/releases/download/v${KARATE_VERSION}/karate-${KARATE_VERSION}.jar`;

function downloadJar(url, dest) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(dest);
    https.get(url, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        return downloadJar(res.headers.location, dest).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        return reject(new Error(`Download failed. Status code: ${res.statusCode}`));
      }
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', (err) => {
      fs.unlink(dest, () => reject(err));
    });
  });
}

(async () => {
  let mockProcess = null;

  try {
    // Descargar JAR si no existe
    if (!fs.existsSync(KARATE_JAR)) {
      console.log(`karate.jar not found, downloading from ${DOWNLOAD_URL}`);
      await downloadJar(DOWNLOAD_URL, KARATE_JAR);
      console.log('✅ karate.jar downloaded');
    } else {
      console.log('✅ Using cached karate.jar');
    }

    // Iniciar mock API si no se pasa API_BASE_URL
    const baseUrl = process.env.API_BASE_URL || `http://localhost:8080`;

    if (!process.env.API_BASE_URL) {
      const mockScript = path.resolve(__dirname, 'mock-api.js');
      if (fs.existsSync(mockScript)) {
        console.log(`🚀 Starting mock API at ${baseUrl}`);
        mockProcess = spawn(process.execPath, [mockScript], { stdio: 'inherit' });
      } else {
        console.error('❌ mock-api.js not found — cannot start mock server');
        process.exit(1);
      }
    }

    // Ejecutar Karate
    const karateArgs = [
      '-jar', KARATE_JAR,
      '-g', 'karate',
      '-o', 'target',
      '-f', 'pretty',
      'karate/api/SauceDemoApi.feature'
    ];

    console.log(`▶️ Running Karate with API_BASE_URL=${baseUrl}`);

    // Crear directorio target si no existe
    const outDir = path.resolve(process.cwd(), 'target');
    try { fs.mkdirSync(outDir, { recursive: true }); } catch {}

    const env = { ...process.env, API_BASE_URL: baseUrl };

    const run = spawn('java', karateArgs, { stdio: 'inherit', env });

    // Manejo de cierre y limpieza
    run.on('exit', (code) => {
      if (mockProcess) mockProcess.kill();
      process.exit(code);
    });

    run.on('error', (err) => {
      if (mockProcess) mockProcess.kill();
      console.error('❌ Failed to start Karate — check Java installation:', err);
      process.exit(3);
    });

  } catch (err) {
    if (mockProcess) mockProcess.kill();
    console.error('❌ Error running Karate:', err);
    process.exit(1);
  }
})();