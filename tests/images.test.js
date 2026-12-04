import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { responsiveImage } from '../src/lib/images.js';

test('creates bounded responsive Sanity image URLs', () => {
  const image = responsiveImage({ url: 'https://cdn.sanity.io/images/example/production/photo.png', width: 1000 });
  assert.match(image.src, /\?w=1000&auto=format$/);
  assert.match(image.srcset, /w=320&auto=format 320w/);
  assert.match(image.srcset, /w=960&auto=format 960w/);
  assert.doesNotMatch(image.srcset, /1280w/);
});

test('caps large images and preserves non-Sanity or unknown-size images', () => {
  const large = responsiveImage({ url: 'https://cdn.sanity.io/images/example/production/photo.png', width: 4000 });
  assert.match(large.src, /w=2048&auto=format/);
  assert.equal(large.srcset.match(/2048w/g).length, 1);
  assert.deepEqual(responsiveImage({ url: '/images/sample.svg', width: 1200 }), { src: '/images/sample.svg' });
  assert.deepEqual(responsiveImage({ url: 'https://cdn.sanity.io/images/example/production/photo.gif', width: 1200 }), { src: 'https://cdn.sanity.io/images/example/production/photo.gif' });
  assert.deepEqual(responsiveImage({ url: 'https://cdn.sanity.io/images/example/production/photo.png' }), { src: 'https://cdn.sanity.io/images/example/production/photo.png' });
});
