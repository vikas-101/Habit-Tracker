let habits = JSON.parse(localStorage.getItem('habits')) || [];

const habitInput = document.getElementById('habitInput');
const addHabitBtn = document.getElementById('addHabitBtn');
const habitsList = document.getElementById('habitsList');

function saveHabits() {
    localStorage.setItem('habits', JSON.stringify(habits));
}

function checkIfCompletedToday(habit) {
    const today = new Date().toDateString();
    return habit.lastCompleted === today;
}

function renderHabits() {
    habitsList.innerHTML = '';
    habits.forEach((habit, index) => {
        const li = document.createElement('li');
        const isCompletedToday = checkIfCompletedToday(habit);
        li.innerHTML = `
            <span class="${isCompletedToday ? 'completed' : ''}">${habit.name} - Streak: ${habit.streak} days</span>
            <button onclick="toggleHabit(${index})">${isCompletedToday ? '<i class="fas fa-undo"></i> Undo' : '<i class="fas fa-check"></i> Complete'}</button>
        `;
        habitsList.appendChild(li);
    });
    renderStreaks(); 
    renderChart();   
}

function toggleHabit(index) {
    const habit = habits[index];
    const today = new Date().toDateString();

    if (checkIfCompletedToday(habit)) {
        habit.lastCompleted = null;
    } else {
    
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const wasYesterday = habit.lastCompleted === yesterday.toDateString();

        habit.lastCompleted = today;
        habit.streak = wasYesterday ? habit.streak + 1 : 1;
    }

    saveHabits();
    renderHabits();
    renderStreaks();
    renderChart(); 
}

function renderStreaks() {
    const totalHabits = habits.length;
    if (totalHabits === 0) {
        document.getElementById('streaksInfo').innerHTML = '<p><i class="fas fa-seedling"></i> No habits yet! Start by adding one above.</p>';
        return;
    }

    const totalStreak = habits.reduce((sum, habit) => sum + habit.streak, 0);
    const avgStreak = (totalStreak / totalHabits).toFixed(1);

    document.getElementById('streaksInfo').innerHTML = `
        <p><i class="fas fa-trophy"></i> Total Habits: ${totalHabits} | Average Streak: ${avgStreak} days</p>
    `;
}

let chart;

function renderChart() {
    const ctx = document.getElementById('progressChart').getContext('2d');
    const labels = habits.map(habit => habit.name);
    const data = habits.map(habit => habit.streak);

    if (chart) {
        chart.destroy(); // Destroy old chart if exists
    }

    chart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Current Streak (days)',
                data: data,
                backgroundColor: 'rgba(102, 126, 234, 0.6)', // Purple to match theme
                borderColor: 'rgba(102, 126, 234, 1)',
                borderWidth: 2,
                borderRadius: 5
            }]
        },
        options: {
            responsive: true,
            scales: {
                y: {
                    beginAtZero: true,
                    grid: {
                        color: 'rgba(0,0,0,0.1)'
                    }
                },
                x: {
                    grid: {
                        display: false
                    }
                }
            },
            plugins: {
                legend: {
                    display: false 
                }
            }
        }
    });
}

function resetAllStreaks() {
    habits.forEach(habit => {
        habit.streak = 0;
        habit.lastCompleted = null;
    });
    saveHabits();
    renderHabits();
    renderChart();
}

function clearAllData() {
    if (confirm('Are you sure? This deletes all habits and streaks!')) {
        localStorage.removeItem('habits');
        habits = [];
        renderHabits();
        renderChart();
    }
}

addHabitBtn.addEventListener('click', () => {
    const name = habitInput.value.trim();
    if (name && !habits.some(h => h.name.toLowerCase() === name.toLowerCase())) {
        habits.push({ name, streak: 0, lastCompleted: null });
        saveHabits();
        renderHabits();
        renderChart(); 
        habitInput.value = '';
    } else if (habits.some(h => h.name.toLowerCase() === name.toLowerCase())) {
        alert('Habit already exists! Try a different name.');
        habitInput.value = '';
    }
});

habitInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addHabitBtn.click();
    }
});

document.getElementById('resetBtn').addEventListener('click', resetAllStreaks);

document.getElementById('clearBtn').addEventListener('click', clearAllData);


renderHabits();
renderStreaks();
renderChart();