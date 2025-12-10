let networkState = {
    routerActive: false,
    devices: [],
    nextDeviceId: 1
};

const networkIP = '192.168.1';
let currentIP = 2;

document.addEventListener('DOMContentLoaded', function() {
    initializeNavigation();
    initializeSimulator();
});

function initializeNavigation() {
    const navButtons = document.querySelectorAll('.nav-btn');
    const sections = document.querySelectorAll('.section');

    navButtons.forEach(button => {
        button.addEventListener('click', function() {
            const sectionId = this.getAttribute('data-section');

            navButtons.forEach(btn => btn.classList.remove('active'));
            sections.forEach(section => section.classList.remove('active'));

            this.classList.add('active');
            document.getElementById(sectionId).classList.add('active');
        });
    });
}

function initializeSimulator() {
    const addDeviceBtn = document.getElementById('addDeviceBtn');
    const toggleRouterBtn = document.getElementById('toggleRouterBtn');
    const clearBtn = document.getElementById('clearBtn');
    const testConnectionBtn = document.getElementById('testConnectionBtn');

    if (addDeviceBtn) addDeviceBtn.addEventListener('click', addDevice);
    if (toggleRouterBtn) toggleRouterBtn.addEventListener('click', toggleRouter);
    if (clearBtn) clearBtn.addEventListener('click', clearNetwork);
    if (testConnectionBtn) testConnectionBtn.addEventListener('click', testConnection);

    updateNetworkDisplay();
}

function toggleRouter() {
    networkState.routerActive = !networkState.routerActive;

    const routerCircle = document.getElementById('router');
    const routerStatus = document.getElementById('routerStatus');

    if (networkState.routerActive) {
        routerCircle.classList.add('active');
        routerStatus.textContent = 'مشغّل ✓';
        routerStatus.classList.remove('status-off');
        routerStatus.classList.add('status-on');
    } else {
        routerCircle.classList.remove('active');
        routerStatus.textContent = 'مُطفأ ✗';
        routerStatus.classList.remove('status-on');
        routerStatus.classList.add('status-off');
        networkState.devices = [];
        currentIP = 2;
    }

    updateNetworkDisplay();
}

function addDevice() {
    if (!networkState.routerActive) {
        alert('⚠️ يجب تشغيل الموجه أولاً!');
        return;
    }

    if (networkState.devices.length >= 10) {
        alert('⚠️ تم الوصول للحد الأقصى من الأجهزة (10 أجهزة)');
        return;
    }

    const deviceId = networkState.nextDeviceId++;
    const deviceIP = `${networkIP}.${currentIP}`;
    currentIP++;

    const device = {
        id: deviceId,
        name: `جهاز ${deviceId}`,
        ip: deviceIP,
        status: 'متصل',
        connected: true,
        addedTime: new Date().toLocaleTimeString('ar-SA')
    };

    networkState.devices.push(device);

    addDeviceToSVG(device);
    updateNetworkDisplay();
    
    showNotification(`✓ تم إضافة ${device.name} بنجاح!`);
}

function addDeviceToSVG(device) {
    const svg = document.getElementById('networkDiagram');
    const deviceIndex = networkState.devices.length;

    const angle = (deviceIndex - 1) * (360 / Math.max(1, networkState.devices.length)) * Math.PI / 180;
    const radius = 150;
    const x = 400 + radius * Math.cos(angle);
    const y = 250 + radius * Math.sin(angle);

    const connectionLine = document.createElementNS('http://www.w3.org/2000/svg', 'line');
    connectionLine.setAttribute('x1', '400');
    connectionLine.setAttribute('y1', '250');
    connectionLine.setAttribute('x2', x);
    connectionLine.setAttribute('y2', y);
    connectionLine.setAttribute('stroke', '#4ECDC4');
    connectionLine.setAttribute('stroke-width', '2');
    svg.appendChild(connectionLine);

    const deviceCircle = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    deviceCircle.setAttribute('cx', x);
    deviceCircle.setAttribute('cy', y);
    deviceCircle.setAttribute('r', '30');
    deviceCircle.setAttribute('fill', '#4ECDC4');
    deviceCircle.setAttribute('stroke', '#333');
    deviceCircle.setAttribute('stroke-width', '2');
    svg.appendChild(deviceCircle);

    const deviceIcon = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    deviceIcon.setAttribute('x', x);
    deviceIcon.setAttribute('y', y + 8);
    deviceIcon.setAttribute('text-anchor', 'middle');
    deviceIcon.setAttribute('font-size', '16');
    deviceIcon.textContent = '💻';
    svg.appendChild(deviceIcon);

    const deviceLabel = document.createElementNS('http://www.w3.org/2000/svg', 'text');
    deviceLabel.setAttribute('x', x);
    deviceLabel.setAttribute('y', y + 45);
    deviceLabel.setAttribute('text-anchor', 'middle');
    deviceLabel.setAttribute('font-size', '12');
    deviceLabel.setAttribute('font-weight', 'bold');
    deviceLabel.textContent = `جهاز ${device.id}`;
    svg.appendChild(deviceLabel);
}

function clearNetwork() {
    if (networkState.devices.length === 0) {
        alert('الشبكة فارغة بالفعل!');
        return;
    }

    if (confirm('هل أنت متأكد من حذف جميع الأجهزة؟')) {
        networkState.devices = [];
        currentIP = 2;
        networkState.nextDeviceId = 1;

        const svg = document.getElementById('networkDiagram');
        const linesToRemove = svg.querySelectorAll('line');
        const circlesToRemove = svg.querySelectorAll('circle:not(#router)');
        const textsToRemove = Array.from(svg.querySelectorAll('text')).slice(1);

        linesToRemove.forEach(line => line.remove());
        circlesToRemove.forEach(circle => circle.remove());
        textsToRemove.forEach(text => text.remove());

        updateNetworkDisplay();
        showNotification('✓ تم مسح الشبكة!');
    }
}

function testConnection() {
    if (!networkState.routerActive) {
        alert('⚠️ الموجه مطفأ! يجب تشغيله أولاً');
        return;
    }

    if (networkState.devices.length === 0) {
        alert('⚠️ لا توجد أجهزة متصلة على الشبكة');
        return;
    }

    let testResults = '📊 نتائج اختبار الاتصال:\n\n';
    let allConnected = true;

    networkState.devices.forEach(device => {
        const isConnected = Math.random() > 0.1;
        device.connected = isConnected;

        if (isConnected) {
            testResults += `✓ ${device.name} (${device.ip}): متصل بنجاح\n`;
            testResults += `  - وقت الاستجابة: ${Math.floor(Math.random() * 30 + 10)}ms\n\n`;
        } else {
            testResults += `✗ ${device.name} (${device.ip}): غير متصل\n\n`;
            allConnected = false;
        }
    });

    testResults += allConnected ? '✅ جميع الأجهزة متصلة بنجاح!' : '⚠️ بعض الأجهزة غير متصلة';

    alert(testResults);
    updateNetworkDisplay();
}

function updateNetworkDisplay() {
    const deviceCountEl = document.getElementById('deviceCount');
    const devicesListEl = document.getElementById('devicesList');

    if (deviceCountEl) {
        deviceCountEl.textContent = networkState.devices.length;
    }

    if (devicesListEl) {
        devicesListEl.innerHTML = '';

        if (networkState.devices.length === 0) {
            devicesListEl.innerHTML = '<p style="text-align: center; color: #999;">لا توجد أجهزة متصلة حالياً</p>';
        } else {
            devicesListEl.innerHTML += '<strong style="display: block; margin-bottom: 10px;">الأجهزة المتصلة:</strong>';
            networkState.devices.forEach(device => {
                const deviceEl = document.createElement('div');
                deviceEl.className = 'device-item';

                const statusIcon = device.connected ? '✓' : '✗';
                const statusColor = device.connected ? '#4CAF50' : '#d32f2f';

                deviceEl.innerHTML = `
                    <span>${device.name}</span>
                    <span style="color: ${statusColor}; font-weight: bold;">${statusIcon}</span>
                    <code>${device.ip}</code>
                `;

                devicesListEl.appendChild(deviceEl);
            });
        }
    }
}

function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4CAF50;
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.2);
        z-index: 1000;
        animation: slideInRight 0.3s ease-in;
        font-weight: bold;
    `;
    notification.textContent = message;

    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease-out';
        setTimeout(() => notification.remove(), 300);
    }, 2000);
}

const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            opacity: 0;
            transform: translateX(100px);
        }
        to {
            opacity: 1;
            transform: translateX(0);
        }
    }
    
    @keyframes slideOutRight {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(100px);
        }
    }
`;
document.head.appendChild(style);
