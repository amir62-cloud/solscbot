// Simple Priority Queue implementation
export class SimplePriorityQueue {
    constructor(compareFn) {
        this.items = [];
        this.compareFn = compareFn;
    }
    enqueue(item) {
        this.items.push(item);
        this.items.sort(this.compareFn);
    }
    dequeue() {
        return this.items.shift();
    }
    isEmpty() {
        return this.items.length === 0;
    }
    size() {
        return this.items.length;
    }
}
