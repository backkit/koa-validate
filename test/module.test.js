const assert = require('node:assert/strict');
const test = require('node:test');

test('validates all chained rules and accepts an empty request', async () => {
  let middleware;
  require('..')({
    koa: {app: {use: fn => { middleware = fn; }}},
    validator: {get: (_, name) => () => name === 'pass'},
    logger: {verbose() {}, error() {}}
  });
  const ctx = {request: {body: {value: 1}}};
  await middleware(ctx, async () => {
    assert.equal(await ctx.validate(false), true);
    ctx.checkBody('value').number('pass').number('fail');
    assert.equal(await ctx.validate(false), false);
  });
});

test('optional fields skip missing input only', async () => {
  let middleware;
  let calls = 0;
  require('..')({
    koa: {app: {use: fn => { middleware = fn; }}},
    validator: {get: () => input => { calls++; return input > 0; }},
    logger: {verbose() {}, error() {}}
  });
  const ctx = {request: {body: {zero: 0}}};
  await middleware(ctx, async () => {
    ctx.checkBody('missing').optional().number('positive');
    assert.equal(await ctx.validate(false), true);
    assert.equal(calls, 0);
    ctx.checkBody('zero').optional().number('positive');
    assert.equal(await ctx.validate(false), false);
    assert.equal(calls, 1);
  });
});
