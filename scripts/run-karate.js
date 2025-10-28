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
        // follow redirect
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
  try {
    if (!fs.existsSync(KARATE_JAR)) {
      console.log('karate.jar not found, downloading', DOWNLOAD_URL);
      await downloadJar(DOWNLOAD_URL, KARATE_JAR);
      console.log('Downloaded karate.jar');
    } else {
      console.log('karate.jar already exists, using cached file');
    }

    // Ensure Java is available
    const java = spawn('java', ['-version']);
    java.on('error', () => {
      console.error('Java not found on PATH. Please install Java 11+ to run Karate tests.');
      process.exit(2);
    });
    java.on('exit', (code) => {
      if (code !== 0 && code !== null) {
        // proceed anyway
      }
      // Run Karate
      const args = ['-jar', KARATE_JAR, 'karate/api'];
      if (process.env.API_BASE_URL) {
        // pass as system property
        args.push(`-Dapi.baseUrl=${process.env.API_BASE_URL}`);
      }
        // If no API_BASE_URL provided, start a local mock API server for tests
        let mockProcess = null;
        const baseUrl = process.env.API_BASE_URL || `http://localhost:8080`;
        if (!process.env.API_BASE_URL) {
          const mockScript = path.resolve(__dirname, 'mock-api.js');
          if (fs.existsSync(mockScript)) {
            console.log('Starting local mock API for Karate at http://localhost:8080');
            mockProcess = spawn(process.execPath, [mockScript], { stdio: 'inherit' });
          }
        }

    // add system property so karate-config can pick it up
  // use -g to point to karate config directory and -o to place reports in target/
  // include pretty format to get readable console output
  const javaArgs = ['-Dapi.baseUrl=' + baseUrl, '-jar', KARATE_JAR, '-g', 'karate', '-o', 'target', '-f', 'pretty', 'karate/api'];
      console.log('Running: java', javaArgs.join(' '));
      const outDir = path.resolve(process.cwd(), 'target');
      try { fs.mkdirSync(outDir, { recursive: true }); } catch(e) {}
      const logFile = path.resolve(outDir, 'karate-run.log');
      const fout = fs.createWriteStream(logFile, { flags: 'w' });
      const run = spawn('java', javaArgs, { stdio: ['ignore', 'pipe', 'pipe'] });
      run.stdout.pipe(fout);
      run.stderr.pipe(fout);
      run.on('exit', (c) => {
        if (mockProcess) {
          try { mockProcess.kill(); } catch(e) {}
        }
        fout.end(() => {
          try {
            const content = fs.readFileSync(logFile, 'utf8');
            console.log('\n===== Karate output =====\n');
            console.log(content);
          } catch(e) {
            console.error('Could not read karate log:', e);
          }
          process.exit(c);
        });
      });
      run.on('error', (err) => {
        if (mockProcess) {
          try { mockProcess.kill(); } catch(e) {}
        }
        console.error('Failed to start Karate:', err);
        process.exit(3);
      });
    });
  } catch (err) {
    console.error('Error running Karate:', err);
    process.exit(1);
  }
})();
