export default class Stopwatch {
    constructor({
        timerTextEle,
    }) {
        this.timerTextEle = timerTextEle;
        this.startedAtMS = 0;
        this.elapsedMS = 0;
        this.frameId = null;
    }

    render() {
        this.timerTextEle.textContent = Stopwatch.format(this.elapsedMS);
    }

    update() {
        this.elapsedMS = Math.floor(performance.now() - this.startedAtMS);
        this.render();
    }

    tick = () => {
        this.update();
        this.frameId = requestAnimationFrame(this.tick);
    }

    start() {
        this.startedAtMS = performance.now();
        this.frameId = requestAnimationFrame(this.tick);
    }

    stop() {
        cancelAnimationFrame(this.frameId);
        this.frameId = null;
        this.update();
    }

    static format(ms, withMS) {
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        const millis = ms % 1000;
        return `${String(minutes).padStart(2, '0')}m:${String(seconds).padStart(2, '0')}s${withMS ? `.${String(millis).padStart(3, '0')}ms` : ''}`;
    }
}