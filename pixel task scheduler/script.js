// 🎮 SIMPLE PRIORITY TASK SCHEDULER

class PriorityQueue {
    constructor() {
        this.heap = [];
    }

    parent(i) { return Math.floor((i - 1) / 2); }
    leftChild(i) { return 2 * i + 1; }
    rightChild(i) { return 2 * i + 2; }

    swap(i, j) {
        [this.heap[i], this.heap[j]] = [this.heap[j], this.heap[i]];
    }

    bubbleUp(index) {
        while (index > 0) {
            let parentIndex = this.parent(index);
            if (this.heap[index].urgency <= this.heap[parentIndex].urgency) break;
            this.swap(index, parentIndex);
            index = parentIndex;
        }
    }

    bubbleDown(index) {
        let length = this.heap.length;
        while (true) {
            let left = this.leftChild(index);
            let right = this.rightChild(index);
            let largest = index;
            if (left < length && this.heap[left].urgency > this.heap[largest].urgency) {
                largest = left;
            }
            if (right < length && this.heap[right].urgency > this.heap[largest].urgency) {
                largest = right;
            }
            if (largest === index) break;
            this.swap(index, largest);
            index = largest;
        }
    }

    insert(task) {
        this.heap.push(task);
        this.bubbleUp(this.heap.length - 1);
    }

    extractMax() {
        if (this.heap.length === 0) return null;
        if (this.heap.length === 1) return this.heap.pop();
        let max = this.heap[0];
        this.heap[0] = this.heap.pop();
        this.bubbleDown(0);
        return max;
    }

    peek() {
        return this.heap.length > 0 ? this.heap[0] : null;
    }

    size() {
        return this.heap.length;
    }
}

class Task {
    constructor(title, deadline, priority) {
        this.title = title;
        this.deadline = new Date(deadline);
        this.priority = priority;
        this.category = this.getCategory();
        this.urgency = this.calculateUrgency();
    }

    getCategory() {
        if (this.priority === 'urgent') return 'Urgent';
        if (this.priority === 'high') return 'High';
        if (this.priority === 'medium') return 'Medium';
        if (this.priority === 'low') return 'Low';
        return 'Normal';
    }

    calculateUrgency() {
        let baseUrgency = { 'urgent': 100, 'high': 75, 'medium': 50, 'low': 25, 'normal': 10 }[this.priority] || 10;
        let now = new Date();
        let timeDiff = this.deadline - now;
        let daysLeft = timeDiff / (1000 * 60 * 60 * 24);
        if (daysLeft < 0) return baseUrgency + 200; // overdue
        if (daysLeft < 1) return baseUrgency + 100; // due today
        if (daysLeft < 3) return baseUrgency + 50; // due soon
        return baseUrgency;
    }

    getTimeLeft() {
        let now = new Date();
        let diff = this.deadline - now;
        if (diff < 0) return 'Overdue';
        let days = Math.floor(diff / (1000 * 60 * 60 * 24));
        let hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        if (days > 0) return `${days}d ${hours}h`;
        return `${hours}h`;
    }
}

class TaskManager {
    constructor() {
        this.tasks = new PriorityQueue();
        this.currentTask = null;
    }

    addTask(title, deadline, priority) {
        let task = new Task(title, deadline, priority);
        this.tasks.insert(task);
        if (!this.currentTask) {
            this.currentTask = this.tasks.peek();
        }
        this.updateUI();
    }

    completeCurrentTask() {
        if (this.currentTask) {
            this.currentTask = null;
            this.getNextTask();
        }
    }

    getNextTask() {
        if (!this.currentTask) {
            this.currentTask = this.tasks.extractMax();
            this.updateUI();
        }
    }

    updateUI() {
        // Update counts
        document.getElementById('taskCount').textContent = this.tasks.size();
        let urgentCount = this.tasks.heap.filter(t => t.priority === 'urgent').length;
        document.getElementById('urgentCount').textContent = urgentCount;

        // Update current quest display
        let currentQuestDiv = document.getElementById('currentQuest');
        if (this.currentTask) {
            currentQuestDiv.innerHTML = `
                <div class="quest-info">
                    <span class="quest-title">🎯 ${this.currentTask.title}</span>
                    <span class="quest-meta">
                        <span>⏳ ${this.currentTask.getTimeLeft()}</span>
                        <span class="priority-${this.currentTask.priority}">🏷️ ${this.currentTask.category}</span>
                    </span>
                </div>
            `;
            document.getElementById('completeBtn').disabled = false;
        } else {
            currentQuestDiv.innerHTML = '<div class="no-quest">No active quest</div>';
            document.getElementById('completeBtn').disabled = true;
        }

        // Update task queue
        let taskQueueDiv = document.getElementById('taskQueue');
        taskQueueDiv.innerHTML = '';
        for (let i = 0; i < this.tasks.heap.length; i++) {
            let task = this.tasks.heap[i];
            let taskDiv = document.createElement('div');
            taskDiv.className = 'task-item';
            taskDiv.innerHTML = `
                <span class="quest-title">${i + 1}. ${task.title}</span>
                <span class="quest-meta">
                    <span>⏳ ${task.getTimeLeft()}</span>
                    <span class="priority-${task.priority}">🏷️ ${task.category}</span>
                </span>
            `;
            taskQueueDiv.appendChild(taskDiv);
        }
    }
}

let taskManager = new TaskManager();

document.addEventListener('DOMContentLoaded', () => {
    // Priority buttons
    document.querySelectorAll('.pixel-btn[data-priority]').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.pixel-btn[data-priority]').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });

    // Add task button
    document.getElementById('addTaskBtn').addEventListener('click', () => {
        let title = document.getElementById('taskTitle').value;
        let deadline = document.getElementById('taskDeadline').value;
        let priority = document.querySelector('.pixel-btn[data-priority].active')?.dataset.priority || 'normal';
        if (title && deadline) {
            taskManager.addTask(title, deadline, priority);
            document.getElementById('taskTitle').value = '';
            document.getElementById('taskDeadline').value = '';
            document.querySelectorAll('.pixel-btn[data-priority]').forEach(b => b.classList.remove('active'));
        }
    });

    // Complete button
    document.getElementById('completeBtn').addEventListener('click', () => {
        taskManager.completeCurrentTask();
    });

    // Clear all button
    document.getElementById('clearAllBtn').addEventListener('click', () => {
        taskManager.tasks = new PriorityQueue();
        taskManager.currentTask = null;
        taskManager.updateUI();
    });
});
