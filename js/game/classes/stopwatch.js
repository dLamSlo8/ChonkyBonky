export default class Stopwatch {
    constructor({
        timerTextEle,
        durationMS,
        onComplete,
        onCompletePromiseToResolve
    }) {
        this.timerTextEle = timerTextEle;
        this.durationMS = durationMS;
        this.onComplete = onComplete;
        this.startedAtMS = 0;
        this.elapsedMS = durationMS ?? 0;
        this.frameId = null;
        this.onCompletePromiseToResolve = onCompletePromiseToResolve;
        this.alreadyCompleted = false;
    }

    render() {
        this.timerTextEle.textContent = Stopwatch.format(this.elapsedMS);
    }

    update() {
        if (this.durationMS) { // is a countdown
            const elapsed = performance.now() - this.startedAtMS;
            this.elapsedMS = Math.max(0, Math.ceil(this.durationMS - elapsed));
            this.render();
            return this.elapsedMS === 0;
        }
        else {
            this.elapsedMS = Math.floor(performance.now() - this.startedAtMS);
            this.render();
        }
    }

    tick = () => {
        if (this.durationMS) {
            if (this.update()) {
                this.frameId = null;
                if (!this.alreadyCompleted) {
                    this.alreadyCompleted = true;
                    this.onComplete?.(this.onCompletePromiseToResolve);
                }
                return;
            }

            this.frameId = requestAnimationFrame(this.tick);
        }
        else {
            this.update();
            this.frameId = requestAnimationFrame(this.tick);
        }
    }

    start() {
        if (this.durationMS) {
            setTimeout(() => {
                if (!this.alreadyCompleted) {
                    this.frameId = null;
                    this.alreadyCompleted = true;
                    this.onComplete?.(this.onCompletePromiseToResolve);
                }
            }, this.durationMS - 500);

            if (this.frameId !== null || this.elapsedMS === 0) return;
            this.startedAtMS = performance.now();
            this.frameId = requestAnimationFrame(this.tick);
        }
        else {
            this.startedAtMS = performance.now();
            this.frameId = requestAnimationFrame(this.tick);
        }
    }

    stop() {
        if (this.durationMS) {
            if (this.frameId === null) return;
            cancelAnimationFrame(this.frameId);
            this.frameId = null;
            this.update();
        }
        else {
            cancelAnimationFrame(this.frameId);
            this.frameId = null;
            this.update();
        }
    }

    static format(ms, withMS) {
        const minutes = Math.floor(ms / 60000);
        const seconds = Math.floor((ms % 60000) / 1000);
        const millis = ms % 1000;
        return `${String(minutes).padStart(2, '0')}m:${String(seconds).padStart(2, '0')}s${withMS ? `.${String(millis).padStart(3, '0')}ms` : ''}`;
    }
}