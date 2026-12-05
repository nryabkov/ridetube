'use strict';
const assert = require('assert');
const EventEmitter = require('events');
const WatchPage = require('../../apps/jap_ridetube/watch_page');

async function run() {
    const client = new EventEmitter();
    const calls = [];
    for (const cmd of ['start', 'tap', 'focusPage', 'pressPage', 'stop'])
        client[cmd] = (...args) => { calls.push([cmd, ...args]); return Promise.resolve(); };
    const frames = [];
    const view = new WatchPage(client, frame => frames.push(frame));
    await view.open('jNQXAC9IVRw', {});
    client.emit('frame', 'page');
    await view.tap(15, 20);
    await view.turn(1);
    await view.press();
    await view.close();
    client.emit('frame', 'late');
    view.press();
    assert.deepStrictEqual(frames, ['page']);
    assert.deepStrictEqual(calls, [
        ['start', 'https://www.youtube.com/watch?v=jNQXAC9IVRw', {}],
        ['tap', 15, 20], ['focusPage', 1], ['pressPage'], ['stop']
    ]);
    await view.open('bad/url').then(() => assert.fail('invalid ID accepted'), () => {});
    client.start = () => Promise.reject(new Error('backend unavailable'));
    await view.open('jNQXAC9IVRw').then(() => assert.fail('startup failure lost'), e => assert.strictEqual(e.message, 'backend unavailable'));
    assert.strictEqual(client.listenerCount('frame'), 0);
}
run().catch(e => { console.error(e); process.exitCode = 1; });
