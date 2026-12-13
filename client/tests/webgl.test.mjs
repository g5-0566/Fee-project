import test from 'node:test';
import assert from 'node:assert/strict';
import { canRender3D } from '../src/utils/webgl.js';

const env = (reduce, getContext) => ({
  matchMedia: () => ({ matches: reduce }),
  document: { createElement: () => ({ getContext }) }
});

test('false with reduced motion', () => assert.equal(canRender3D(env(true, () => ({}))), false));
test('false without a context', () => assert.equal(canRender3D(env(false, () => null)), false));
test('false when getContext throws', () => assert.equal(canRender3D(env(false, () => { throw new Error('x'); })), false));
test('false without document', () => assert.equal(canRender3D({ matchMedia: () => ({ matches: false }) }), false));
test('true with webgl2', () => assert.equal(canRender3D(env(false, (k) => (k === 'webgl2' ? {} : null))), true));
test('false when save-data is on', () => assert.equal(canRender3D({ ...env(false, (k) => (k === 'webgl2' ? {} : null)), navigator: { connection: { saveData: true } } }), false));
test('false on a 2g connection', () => assert.equal(canRender3D({ ...env(false, (k) => (k === 'webgl2' ? {} : null)), navigator: { connection: { effectiveType: '2g' } } }), false));
