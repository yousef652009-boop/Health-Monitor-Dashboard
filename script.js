// ====================== عناصر HTML ======================
const loginContainer = document.getElementById("loginContainer");
const emailInput = document.getElementById("emailInput");
const passwordInput = document.getElementById("passwordInput");
const loginBtn = document.getElementById("loginBtn");
const loginError = document.getElementById("loginError");

const dashboard = document.getElementById("dashboard");

const connectBtn = document.getElementById("connectBtn");
const statusText = document.getElementById("status");

const heart = document.getElementById("heart");
const oxygen = document.getElementById("oxygen");
const pressure = document.getElementById("pressure");
const bpName = document.getElementById("bpName");

const userSelect = document.getElementById("userSelect");
const recordBtns = document.querySelectorAll(".record-btn");
const recordDisplay = document.getElementById("recordDisplay");
const exportBtn = document.getElementById("exportBtn");

let connected = false;

// ====================== المستخدمين ======================
const users = [
    {name: "Yousef"},
    {name: "Hoda"},
    {name: "Marwan"},
    {name: "Zain"},
    {name: "Sara"}
];

let currentUserIndex = 0;

// ====================== Chart.js إعداد ======================
const heartChartCtx = document.getElementById('heartChart').getContext('2d');
const oxygenChartCtx = document.getElementById('oxygenChart').getContext('2d');
const pressureChartCtx = document.getElementById('pressureChart').getContext('2d');

const heartData = { labels: [], datasets: [{ label: '❤️ Heart Rate', data: [], borderColor: 'red', tension: 0.3, fill: false }] };
const oxygenData = { labels: [], datasets: [{ label: '🩸 Oxygen', data: [], borderColor: 'blue', tension: 0.3, fill: false }] };
const pressureData = { 
    labels: [], 
    datasets: [
        { label: 'Systolic', data: [], borderColor: 'green', tension: 0.3, fill: false },
        { label: 'Diastolic', data: [], borderColor: 'orange', tension: 0.3, fill: false }
    ] 
};

const heartChart = new Chart(heartChartCtx, { type: 'line', data: heartData, options: { responsive: true, plugins:{legend:{display:true}, tooltip:{enabled:true}} } });
const oxygenChart = new Chart(oxygenChartCtx, { type: 'line', data: oxygenData, options: { responsive: true, plugins:{legend:{display:true}, tooltip:{enabled:true}} } });
const pressureChart = new Chart(pressureChartCtx, { type: 'line', data: pressureData, options: { responsive: true, plugins:{legend:{display:true}, tooltip:{enabled:true}} } });

// ====================== LocalStorage ======================
function loadUserData(userIndex) {
    const saved = localStorage.getItem(`user_${userIndex}_data`);
    if (saved) return JSON.parse(saved);
    return {heart: [], oxygen: [], systolic: [], diastolic: [], times: []};
}

function saveUserData(userIndex, data) {
    localStorage.setItem(`user_${userIndex}_data`, JSON.stringify(data));
}

let userData = loadUserData(currentUserIndex);

// ====================== تغيير المستخدم ======================
userSelect.addEventListener("change", () => {
    currentUserIndex = parseInt(userSelect.value);
    bpName.textContent = users[currentUserIndex].name;
    userData = loadUserData(currentUserIndex);
    recordDisplay.innerHTML = `<p>Select a record to view averages for ${users[currentUserIndex].name}</p>`;
});

// ====================== LOGIN ======================
loginBtn.addEventListener("click", () => {
    const email = emailInput.value.trim();
    const password = passwordInput.value.trim();

    // شرط تحقق @gmail.com
    if(email === "" || password === "" || !email.endsWith("@gmail.com")) {
        loginError.textContent = "Email or password is incorrect!";
        loginError.classList.remove("hidden");
        return;
    }

    // دخول صحيح
    loginContainer.style.display = "none";
    dashboard.classList.remove("hidden");
});

// ====================== CONNECT ======================
connectBtn.addEventListener("click", () => {
    if (!connected) {
        connectBtn.textContent = "Connecting...";
        setTimeout(() => {
            connected = true;
            connectBtn.textContent = "✅ Connected";
            statusText.classList.remove("hidden");
            bpName.textContent = users[currentUserIndex].name;
            startMonitoring();
        }, 2000);
    }
});

// ====================== MONITORING ======================
function startMonitoring() {
    setInterval(() => {
        const timeLabel = new Date().toLocaleTimeString([], {hour: '2-digit', minute:'2-digit', second:'2-digit'});

        // أرقام طبيعية مع زيادة/نقص تدريجي
        let lastHeart = userData.heart.length ? userData.heart[userData.heart.length-1] : 75;
        let heartRate = lastHeart + Math.floor(Math.random() * 3) * (Math.random() > 0.5 ? 1 : -1);
        if(heartRate < 68) heartRate = 68;
        if(heartRate > 100) heartRate = 100;

        let lastOxy = userData.oxygen.length ? userData.oxygen[userData.oxygen.length-1] : 97;
        let oxy = lastOxy + Math.floor(Math.random() * 2) * (Math.random() > 0.5 ? 1 : -1);
        if(oxy < 95) oxy = 95;
        if(oxy > 99) oxy = 99;

        let lastSys = userData.systolic.length ? userData.systolic[userData.systolic.length-1] : 120;
        let sys = lastSys + Math.floor(Math.random() * 3) * (Math.random() > 0.5 ? 1 : -1);
        if(sys < 110) sys = 110;
        if(sys > 130) sys = 130;

        let lastDia = userData.diastolic.length ? userData.diastolic[userData.diastolic.length-1] : 75;
        let dia = lastDia + Math.floor(Math.random() * 3) * (Math.random() > 0.5 ? 1 : -1);
        if(dia < 70) dia = 70;
        if(dia > 85) dia = 85;

        heart.textContent = heartRate + " bpm";
        oxygen.textContent = oxy + " %";
        pressure.textContent = sys + " / " + dia;

        updateChart(heartChart, heartData, heartRate, timeLabel);
        updateChart(oxygenChart, oxygenData, oxy, timeLabel);
        updateChartBP(pressureChart, pressureData, sys, dia, timeLabel);

        userData.heart.push(heartRate);
        userData.oxygen.push(oxy);
        userData.systolic.push(sys);
        userData.diastolic.push(dia);
        userData.times.push(timeLabel);

        if (userData.heart.length > 50) {
            userData.heart.shift();
            userData.oxygen.shift();
            userData.systolic.shift();
            userData.diastolic.shift();
            userData.times.shift();
        }

        saveUserData(currentUserIndex, userData);

    }, 3000);
}

// ====================== UPDATE CHART ======================
function updateChart(chart, chartData, value, label) {
    if (chartData.labels.length >= 10) {
        chartData.labels.shift();
        chartData.datasets[0].data.shift();
    }
    chartData.labels.push(label);
    chartData.datasets[0].data.push(value);
    chart.update();
}

function updateChartBP(chart, chartData, sys, dia, label) {
    if (chartData.labels.length >= 10) {
        chartData.labels.shift();
        chartData.datasets[0].data.shift();
        chartData.datasets[1].data.shift();
    }
    chartData.labels.push(label);
    chartData.datasets[0].data.push(sys);
    chartData.datasets[1].data.push(dia);
    chart.update();
}

// ====================== RECORDS ======================
recordBtns.forEach(btn => {
    btn.addEventListener("click", () => {
        const period = btn.getAttribute("data-period");

        let range = 10; 
        if (period === "weekly") range = 30;
        if (period === "monthly") range = 50;

        const len = userData.heart.length;
        const start = Math.max(0, len - range);

        const heartAvg = Math.round(userData.heart.slice(start).reduce((a,b)=>a+b,0)/Math.max(1, len-start));
        const oxyAvg = Math.round(userData.oxygen.slice(start).reduce((a,b)=>a+b,0)/Math.max(1, len-start));
        const sysAvg = Math.round(userData.systolic.slice(start).reduce((a,b)=>a+b,0)/Math.max(1, len-start));
        const diaAvg = Math.round(userData.diastolic.slice(start).reduce((a,b)=>a+b,0)/Math.max(1, len-start));

        recordDisplay.innerHTML = `
            <p><strong>${period.toUpperCase()} Averages (${users[currentUserIndex].name})</strong></p>
            <p>❤️ Heart Rate: ${heartAvg} bpm</p>
            <p>🩸 Oxygen: ${oxyAvg} %</p>
            <p>💉 Blood Pressure: ${sysAvg} / ${diaAvg}</p>
        `;
    });
});

// ====================== EXPORT CSV ======================
exportBtn.addEventListener("click", () => {
    let csvContent = "Time,Heart,Oxygen,Systolic,Diastolic\n";
    userData.times.forEach((t, i) => {
        csvContent += `${t},${userData.heart[i]},${userData.oxygen[i]},${userData.systolic[i]},${userData.diastolic[i]}\n`;
    });

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${users[currentUserIndex].name}_data.csv`);
    link.click();
});