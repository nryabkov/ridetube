'use strict';

// The caller owns a BrowserClient and its viewport for the lifetime of this view.
class WatchPage {
    constructor(client, draw) {
        this.client = client;
        this.draw = draw;
        this.visible = false;
        this.onFrame = frame => { if (this.visible) this.draw(frame); };
    }

    async open(videoId, options) {
        if (typeof videoId !== 'string' || !/^[A-Za-z0-9_-]{11}$/.test(videoId))
            throw new Error('Invalid YouTube video ID');
        if (this.visible) throw new Error('Watch page already open');
        this.visible = true;
        this.client.on('frame', this.onFrame);
        try {
            await this.client.start('https://www.youtube.com/watch?v=' + videoId, options);
        } catch (error) {
            this.detach();
            throw error;
        }
    }

    tap(x, y) { if (this.visible) return this.client.tap(x, y); }
    turn(delta) { if (this.visible) return this.client.focusPage(delta); }
    press() { if (this.visible) return this.client.pressPage(); }

    detach() {
        this.visible = false;
        this.client.removeListener('frame', this.onFrame);
    }

    close() {
        if (!this.visible) return;
        this.detach();
        return this.client.stop();
    }
}

module.exports = WatchPage;
