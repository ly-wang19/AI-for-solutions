// 从URL参数获取公司信息
const urlParams = new URLSearchParams(window.location.search);
const companyData = {
    name: urlParams.get('name') || '示例公司',
    description: urlParams.get('description') || '这是一家专注于创新和发展的企业',
    painPoints: JSON.parse(decodeURIComponent(urlParams.get('painPoints') || '[]')),
    aiSolutions: JSON.parse(decodeURIComponent(urlParams.get('aiSolutions') || '[]')),
    implementation: JSON.parse(decodeURIComponent(urlParams.get('implementation') || '[]')),
    benefits: JSON.parse(decodeURIComponent(urlParams.get('benefits') || '[]'))
};

// 更新页面标题和描述
document.title = `${companyData.name} AI提质增效方案`;
document.querySelector('.company-name').textContent = `${companyData.name} AI提质增效平台`;
document.querySelector('.company-desc').textContent = companyData.description;

// 渲染业务痛点
const painPointsContainer = document.getElementById('painPoints');
companyData.painPoints.forEach(point => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
        <h3>${point.title}</h3>
        <p>${point.description}</p>
    `;
    painPointsContainer.appendChild(card);
});

// 渲染AI解决方案
const aiSolutionsContainer = document.getElementById('aiSolutions');
companyData.aiSolutions.forEach(solution => {
    const card = document.createElement('div');
    card.className = 'card';
    card.innerHTML = `
        <h3>${solution.title}</h3>
        <p>${solution.description}</p>
        <ul>
            ${solution.features.map(feature => `<li>${feature}</li>`).join('')}
        </ul>
    `;
    aiSolutionsContainer.appendChild(card);
});

// 渲染实施路径
const implementationContainer = document.getElementById('implementation');
companyData.implementation.forEach((step, index) => {
    const item = document.createElement('div');
    item.className = 'timeline-item';
    item.innerHTML = `
        <div class="timeline-content ${index % 2 === 0 ? 'left' : 'right'}">
            <h3>第${index + 1}阶段：${step.title}</h3>
            <p>${step.description}</p>
            <ul>
                ${step.tasks.map(task => `<li>${task}</li>`).join('')}
            </ul>
        </div>
    `;
    implementationContainer.appendChild(item);
});

// 渲染预期收益
const benefitsContainer = document.getElementById('benefits');
companyData.benefits.forEach(benefit => {
    const card = document.createElement('div');
    card.className = 'metric-card';
    card.innerHTML = `
        <div class="metric-value">${benefit.value}</div>
        <h3>${benefit.title}</h3>
        <p>${benefit.description}</p>
    `;
    benefitsContainer.appendChild(card);
});
