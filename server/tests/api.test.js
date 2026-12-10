import assert from 'node:assert/strict';
import dns from 'node:dns';
import http from 'node:http';
import { after, before, describe, it } from 'node:test';
import mongoose from 'mongoose';

process.env.NODE_ENV = 'test';

const { default: app } = await import('../app.js');
const { configureDns, parseDnsServers, resolveDbOptions } = await import('../config/db.js');
const { default: Project } = await import('../models/Project.js');
const { default: TestCase } = await import('../models/TestCase.js');
const { default: BugReport } = await import('../models/BugReport.js');
const { default: TestExecution } = await import('../models/TestExecution.js');

let server;
let baseUrl;

before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => {
    server.close(resolve);
  });
});

describe('API Health & Error Handling (No DB Connected)', () => {
  it('GET /api/health returns 200 with honest database disconnected status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    const body = await res.json();

    assert.equal(res.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.status, 'ok');
    assert.equal(body.database, 'disconnected');
  });

  it('GET /api/projects returns 503 when MongoDB is unavailable', async () => {
    const res = await fetch(`${baseUrl}/api/projects`);
    const body = await res.json();

    assert.equal(res.status, 503);
    assert.equal(body.success, false);
    assert.match(body.error, /Database unavailable/i);
  });

  it('GET /api/unknown-route returns 404 JSON error', async () => {
    const res = await fetch(`${baseUrl}/api/unknown-route`);
    const body = await res.json();

    assert.equal(res.status, 404);
    assert.equal(body.success, false);
    assert.match(body.error, /Not found/i);
  });
});

describe('Mongoose Model Validation & JSON Serialization', () => {
  it('validates Project schema and serializes id instead of _id', () => {
    const valid = new Project({
      key: 'tp-auth',
      name: 'Auth Service',
      description: 'Authentication and session tests',
    });
    assert.equal(valid.validateSync(), undefined);

    const json = valid.toJSON();
    assert.equal(typeof json.id, 'string');
    assert.equal(json._id, undefined);
    assert.equal(json.__v, undefined);
    assert.equal(json.key, 'TP-AUTH');

    const invalid = new Project({ key: '!' });
    const err = invalid.validateSync();
    assert.ok(err.errors.key);
    assert.ok(err.errors.name);
    assert.ok(err.errors.description);
  });

  it('validates TestCase schema enums and required fields', () => {
    const valid = new TestCase({
      projectId: new mongoose.Types.ObjectId(),
      title: 'Verify JWT rotation',
      description: 'Replay old refresh token',
      priority: 'Critical',
      expectedResult: '401 Unauthorized',
    });
    assert.equal(valid.validateSync(), undefined);
    assert.equal(valid.lastStatus, 'Not Run');

    const invalid = new TestCase({ priority: 'Urgent' });
    const err = invalid.validateSync();
    assert.ok(err.errors.projectId);
    assert.ok(err.errors.title);
    assert.ok(err.errors.priority);
  });

  it('validates BugReport schema and normalizes empty testCaseId in JSON', () => {
    const valid = new BugReport({
      projectId: new mongoose.Types.ObjectId(),
      title: 'MFA rate limit missing',
      severity: 'High',
      status: 'Open',
      reproductionSteps: '1. Submit 6 invalid codes',
    });
    assert.equal(valid.validateSync(), undefined);
    assert.equal(valid.toJSON().testCaseId, '');

    const invalid = new BugReport({ severity: 'Blocker' });
    const err = invalid.validateSync();
    assert.ok(err.errors.severity);
    assert.ok(err.errors.reproductionSteps);
  });

  it('validates TestExecution schema statuses', () => {
    const valid = new TestExecution({
      testCaseId: new mongoose.Types.ObjectId(),
      projectId: new mongoose.Types.ObjectId(),
      status: 'Passed',
    });
    assert.equal(valid.validateSync(), undefined);

    const invalid = new TestExecution({ status: 'Skipped' });
    const err = invalid.validateSync();
    assert.ok(err.errors.status);
    assert.ok(err.errors.testCaseId);
  });
});

describe('MongoDB URI Database Name Resolution', () => {
  it('defaults dbName to testpilot_ai when URI has no database path', () => {
    const opts = resolveDbOptions('mongodb+srv://user:pass@cluster.mongodb.net/');
    assert.equal(opts.dbName, 'testpilot_ai');
  });

  it('preserves explicit database name when URI specifies one', () => {
    const opts = resolveDbOptions('mongodb+srv://user:pass@cluster.mongodb.net/custom_db?retryWrites=true');
    assert.equal(opts.dbName, undefined);
  });
});

describe('Node.js DNS Resolver Configuration', () => {
  it('defaults to Cloudflare DNS when DNS_SERVERS is unset or blank', () => {
    assert.deepEqual(parseDnsServers(undefined), ['1.1.1.1', '1.0.0.1']);
    assert.deepEqual(parseDnsServers('   '), ['1.1.1.1', '1.0.0.1']);
  });

  it('parses and validates custom comma-separated DNS server IPs', () => {
    assert.deepEqual(parseDnsServers('8.8.8.8, 8.8.4.4'), ['8.8.8.8', '8.8.4.4']);
    assert.deepEqual(parseDnsServers('2606:4700:4700::1111, 1.1.1.1'), [
      '2606:4700:4700::1111',
      '1.1.1.1',
    ]);
  });

  it('filters out invalid entries and falls back to Cloudflare if none are valid', () => {
    assert.deepEqual(parseDnsServers('invalid-host, 8.8.8.8, 999.999.1.1'), ['8.8.8.8']);
    assert.deepEqual(parseDnsServers('not-an-ip, example.com'), ['1.1.1.1', '1.0.0.1']);
  });

  it('applies configured DNS servers to Node.js dns.setServers()', () => {
    const previousServers = dns.getServers();
    try {
      const applied = configureDns('1.1.1.1,1.0.0.1');
      assert.deepEqual(applied, ['1.1.1.1', '1.0.0.1']);
      assert.deepEqual(dns.getServers(), ['1.1.1.1', '1.0.0.1']);
    } finally {
      dns.setServers(previousServers);
    }
  });
});
