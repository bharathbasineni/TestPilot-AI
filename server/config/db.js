import dns from 'node:dns';
import net from 'node:net';
import mongoose from 'mongoose';

const DEFAULT_DB_NAME = 'testpilot_ai';
const DEFAULT_DNS_SERVERS = ['1.1.1.1', '1.0.0.1'];

export function isDbConnected() {
  return mongoose.connection.readyState === 1;
}

export function parseDnsServers(rawServers = process.env.DNS_SERVERS) {
  if (!rawServers || !rawServers.trim()) {
    return [...DEFAULT_DNS_SERVERS];
  }

  const parsed = rawServers
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);

  const valid = parsed.filter((entry) => net.isIP(entry) !== 0);

  if (valid.length !== parsed.length) {
    console.warn('Ignored invalid IP entries in DNS_SERVERS.');
  }

  if (valid.length === 0) {
    console.warn('No valid IP addresses found in DNS_SERVERS. Falling back to Cloudflare DNS.');
    return [...DEFAULT_DNS_SERVERS];
  }

  return valid;
}

export function configureDns(rawServers = process.env.DNS_SERVERS) {
  const servers = parseDnsServers(rawServers);
  dns.setServers(servers);
  return servers;
}

export function resolveDbOptions(uri) {
  const options = {
    serverSelectionTimeoutMS: 5000,
  };

  try {
    const normalized = uri.replace(/^mongodb(\+srv)?:\/\//, 'https://');
    const parsed = new URL(normalized);
    const dbPath = parsed.pathname.replace(/^\/+/, '');
    if (!dbPath) {
      options.dbName = DEFAULT_DB_NAME;
    }
  } catch {
    options.dbName = DEFAULT_DB_NAME;
  }

  return options;
}

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri || uri === 'your_mongodb_connection_string' || uri.includes('<db_password>')) {
    console.warn(
      'MONGODB_URI is not configured in server/.env. Database-backed routes will return 503 until a valid MongoDB Atlas URI is provided.'
    );
    return false;
  }

  try {
    const dnsServers = configureDns();
    const options = resolveDbOptions(uri);
    await mongoose.connect(uri, options);
    console.log(
      `MongoDB connected: ${mongoose.connection.host}/${mongoose.connection.name} (DNS: ${dnsServers.join(', ')})`
    );
    return true;
  } catch (error) {
    console.error(`MongoDB connection failed: ${error.message}`);
    return false;
  }
}
