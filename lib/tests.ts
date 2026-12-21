/* eslint-disable */

// ensure all packs have the correct peer dependency, repository url, and homepage url

import assert from 'assert';
import { readdirSync, statSync } from 'fs';
import { join } from 'path';
import { satisfies } from 'semver';

const packsDir = join(__dirname, '../../packs');
const packs = readdirSync(packsDir).filter(dir => statSync(join(packsDir, dir)).isDirectory());

const manifest = require('../../package.json');

packs.forEach((pack) => {
  const packManifest = require(`../../packs/${pack}/package.json`);

  assert.strictEqual(packManifest.repository.url, manifest.repository.url, `pack "${packManifest.name}: invalid repository url "${packManifest.repository.url}"`);
  assert(packManifest.homepage.startsWith(`${manifest.homepage}/tree/master/packs/`), `pack "${packManifest.name}: invalid homepage "${packManifest.homepage}"`);
  const range = packManifest.peerDependencies['nodebb-plugin-emoji'];
  assert(satisfies(manifest.version, range), `pack "${packManifest.name}": peer dependency range "${range}" not satisfied by version "${manifest.version}"`);
});

const { test } = require('node:test') as typeof import('node:test');

test('notification emoji', async (t) => {
  Object.assign(global, {
    nodebb: {
      require: (id: string) => id === './src/meta' ? { config: {} } : { escapeHTML: String },
    },
  });
  const parser = require('./parse') as typeof import('./parse');
  const { tableFile } = require('./build');
  const table = {
    clap2: { name: 'clap2', pack: 'customizations', image: 'clap.png' },
    thumbsup: { name: 'thumbsup', character: '👍', pack: 'test', image: 'thumb.png' },
  };
  t.mock.method(require('fs-extra'), 'readFile', async (file: string) =>
    JSON.stringify(file === tableFile ? table : {}));
  parser.setOptions({ titles: true, ascii: false, native: true, baseUrl: '' });

  await t.test('renders uploaded emoji in the notification body', async () => {
    const data = await parser.notifications({ notifications: [{ bodyShort: 'reacted with :clap2:' }] });
    assert.match(data.notifications[0].bodyShort, /^reacted with <img\s/);
    assert.match(data.notifications[0].bodyShort, /customizations\/clap\.png/);
  });

  await t.test('keeps Unicode reactions and unknown shortcodes as text', async () => {
    const data = await parser.notifications({ notifications: [{ bodyShort: ':thumbsup: :unknown:' }] });
    assert.strictEqual(data.notifications[0].bodyShort, '👍 :unknown:');
  });

  await t.test('keeps image markup out of topic titles', async () => {
    const data = await parser.topic({ topic: { title: ':clap2:' } });
    assert.strictEqual(data.topic.title, ':clap2:');
  });
});
