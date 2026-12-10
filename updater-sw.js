const fs = require('fs');
const path = require('path');

// Get the environment from the command, default to 'dev'
const env = process.argv[2] ? '.'+process.argv[2] : '';

console.log(`✅ Environment Selected: ${env}`);

const envPath = path.join(__dirname,  `./src/environments/environment${env}.ts`);
const configPath = path.join(__dirname, './ngsw-config.json');

// Read the environment.ts file as a string
const envContent = fs.readFileSync(envPath, 'utf8');

// Extract the version using a regex
const versionName = envContent.match(/versionName:\s*['"`](.*?)['"`]/);
const versionCode = envContent.match(/versionCode:\s*([\d.]+)/);

if (!versionName || !versionCode) {
  console.error('Error: Version details not found in environment file');
  process.exit(1);
}

const version = versionName[1];
const code = versionCode[1];

// Read ngsw-config.json
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));

// Update the version
config.appData = { version, code };

// Write back the updated config
fs.writeFileSync(configPath, JSON.stringify(config, null, 2));

console.log(`✅ Updated ngsw-config.json with version: ${version} (${code})`);
