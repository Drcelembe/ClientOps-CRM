// ------------ Storage Setup ------------
const LS_KEY = "clientops-store";
const uid = () => Math.random().toString(36).slice(2, 9);
let store = JSON.parse(localStorage.getItem(LS_KEY) || '{"clients":[],"projects":[],"invoices":[],"tasks":[]}');

function saveStore(){ 
    localStorage.setItem(LS_KEY, JSON.stringify(store)); 
    updateCounts();
    render(); 
}

// ------------ Tabs ------------
let currentTab = "clients";
document.querySelectorAll(".tab").forEach(t=>t.onclick = ()=>{
    document.querySelectorAll(".tab").forEach(x=>x.classList.remove("active"));
    t.classList.add("active");
    currentTab = t.dataset.tab;
    render();
});

// ------------ Update Counts ------------
function updateCounts() {
    document.getElementById("clientsCount").textContent = store.clients.length;
    document.getElementById("projectsCount").textContent = store.projects.length;
    document.getElementById("invoicesCount").textContent = store.invoices.length;
    document.getElementById("tasksCount").textContent = store.tasks.length;
}

// ------------ Render Functions ------------
function render(){
    // KPIs
    const revenue = store.invoices.filter(i=>i.status==="Paid").reduce((a,b)=>a+Number(b.amount||0),0);
    const outstanding = store.invoices.filter(i=>i.status!=="Paid").reduce((a,b)=>a+Number(b.amount||0),0);
    const active = store.projects.filter(p=>p.status==="Active").length;
    const completionRate = store.tasks.length > 0 
        ? Math.round((store.tasks.filter(t=>t.status==="Completed").length / store.tasks.length) * 100) 
        : 0;
    
    document.getElementById("kpiRevenue").innerText = "R"+revenue;
    document.getElementById("kpiOutstanding").innerText = "R"+outstanding;
    document.getElementById("kpiActive").innerText = active;
    document.getElementById("kpiCompletion").innerText = completionRate + "%";
    
    // Render charts
    renderCharts();

    // Get filters
    const searchText = document.getElementById("searchBox").value.toLowerCase();
    const statusFilter = document.getElementById("statusFilter").value;
    const clientFilter = document.getElementById("clientFilter").value;

    // Table content
    let html = "";
    
    if(currentTab==="clients"){
        let clients = store.clients;
        
        // Apply filters
        if (searchText) {
            clients = clients.filter(c => 
                c.name.toLowerCase().includes(searchText) || 
                c.email.toLowerCase().includes(searchText) ||
                c.phone.toLowerCase().includes(searchText)
            );
        }
        
        if (clients.length === 0) {
            html = `<div class="empty-state">
                        <i class="fas fa-users"></i>
                        <h3>No clients found</h3>
                        <p>Add your first client to get started</p>
                    </div>`;
        } else {
            html += `<table><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Actions</th></tr></thead><tbody>`;
            clients.forEach(c=>{
                html += `<tr>
                            <td>${c.name}</td>
                            <td>${c.email}</td>
                            <td>${c.phone}</td>
                            <td class="actions">
                                <button class="icon-btn edit" onclick="editItem('clients', '${c.id}')"><i class="fas fa-edit"></i></button>
                                <button class="icon-btn delete" onclick="confirmDelete('clients', '${c.id}', '${c.name}')"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>`;
            });
            html += `</tbody></table>`;
        }
    }
    
    if(currentTab==="projects"){
        let projects = store.projects;
        
        // Apply filters
        if (searchText) {
            projects = projects.filter(p => 
                p.name.toLowerCase().includes(searchText)
            );
        }
        
        if (statusFilter) {
            projects = projects.filter(p => p.status.toLowerCase() === statusFilter);
        }
        
        if (clientFilter) {
            projects = projects.filter(p => p.clientId === clientFilter);
        }
        
        if (projects.length === 0) {
            html = `<div class="empty-state">
                        <i class="fas fa-briefcase"></i>
                        <h3>No projects found</h3>
                        <p>Add your first project to get started</p>
                    </div>`;
        } else {
            html += `<table><thead><tr><th>Name</th><th>Client</th><th>Status</th><th>Budget</th><th>Actions</th></tr></thead><tbody>`;
            projects.forEach(p=>{
                const client = store.clients.find(c => c.id === p.clientId) || {name: "Unknown"};
                html += `<tr>
                            <td>${p.name}</td>
                            <td>${client.name}</td>
                            <td><span class="status ${p.status.toLowerCase()}">${p.status}</span></td>
                            <td>R${p.budget}</td>
                            <td class="actions">
                                <button class="icon-btn edit" onclick="editItem('projects', '${p.id}')"><i class="fas fa-edit"></i></button>
                                <button class="icon-btn delete" onclick="confirmDelete('projects', '${p.id}', '${p.name}')"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>`;
            });
            html += `</tbody></table>`;
        }
    }
    
    if(currentTab==="invoices"){
        let invoices = store.invoices;
        
        // Apply filters
        if (searchText) {
            invoices = invoices.filter(i => 
                i.client.toLowerCase().includes(searchText)
            );
        }
        
        if (statusFilter) {
            invoices = invoices.filter(i => i.status.toLowerCase() === statusFilter);
        }
        
        if (clientFilter) {
            invoices = invoices.filter(i => i.clientId === clientFilter);
        }
        
        if (invoices.length === 0) {
            html = `<div class="empty-state">
                        <i class="fas fa-file-invoice-dollar"></i>
                        <h3>No invoices found</h3>
                        <p>Add your first invoice to get started</p>
                    </div>`;
        } else {
            html += `<table><thead><tr><th>Client</th><th>Amount</th><th>Status</th><th>Due Date</th><th>Actions</th></tr></thead><tbody>`;
            invoices.forEach(i=>{
                html += `<tr>
                            <td>${i.client}</td>
                            <td>R${i.amount}</td>
                            <td><span class="status ${i.status.toLowerCase()}">${i.status}</span></td>
                            <td>${i.dueDate || 'N/A'}</td>
                            <td class="actions">
                                <button class="icon-btn edit" onclick="editItem('invoices', '${i.id}')"><i class="fas fa-edit"></i></button>
                                <button class="icon-btn delete" onclick="confirmDelete('invoices', '${i.id}', 'Invoice #${i.id.slice(0,4)}')"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>`;
            });
            html += `</tbody></table>`;
        }
    }
    
    if(currentTab==="tasks"){
        let tasks = store.tasks;
        
        // Apply filters
        if (searchText) {
            tasks = tasks.filter(t => 
                t.title.toLowerCase().includes(searchText)
            );
        }
        
        if (statusFilter) {
            tasks = tasks.filter(t => t.status.toLowerCase() === statusFilter);
        }
        
        if (tasks.length === 0) {
            html = `<div class="empty-state">
                        <i class="fas fa-clipboard-list"></i>
                        <h3>No tasks found</h3>
                        <p>Add your first task to get started</p>
                    </div>`;
        } else {
            html += `<table><thead><tr><th>Task</th><th>Project</th><th>Status</th><th>Due Date</th><th>Actions</th></tr></thead><tbody>`;
            tasks.forEach(t=>{
                const project = store.projects.find(p => p.id === t.projectId) || {name: "General"};
                html += `<tr>
                            <td>${t.title}</td>
                            <td>${project.name}</td>
                            <td><span class="status ${t.status.toLowerCase()}">${t.status}</span></td>
                            <td>${t.dueDate || 'N/A'}</td>
                            <td class="actions">
                                <button class="icon-btn edit" onclick="editItem('tasks', '${t.id}')"><i class="fas fa-edit"></i></button>
                                <button class="icon-btn delete" onclick="confirmDelete('tasks', '${t.id}', '${t.title}')"><i class="fas fa-trash"></i></button>
                            </td>
                        </tr>`;
            });
            html += `</tbody></table>`;
        }
    }
    
    document.getElementById("content").innerHTML = html;
    
    // Update client filter options
    updateClientFilter();
}

// Render mini charts for dashboard
function renderCharts() {
    // Revenue chart (last 6 months simulation)
    const revenueChart = document.getElementById("revenueChart");
    revenueChart.innerHTML = '';
    for (let i = 0; i < 6; i++) {
        const bar = document.createElement('div');
        bar.className = 'chart-bar';
        bar.style.height = `${20 + Math.random() * 40}%`;
        revenueChart.appendChild(bar);
    }
    
    // Outstanding chart
    const outstandingChart = document.getElementById("outstandingChart");
    outstandingChart.innerHTML = '';
    for (let i = 0; i < 6; i++) {
        const bar = document.createElement('div');
        bar.className = 'chart-bar';
        bar.style.height = `${10 + Math.random() * 50}%`;
        outstandingChart.appendChild(bar);
    }
    
    // Projects chart
    const projectsChart = document.getElementById("projectsChart");
    projectsChart.innerHTML = '';
    const activeCount = store.projects.filter(p => p.status === "Active").length;
    const completedCount = store.projects.filter(p => p.status === "Completed").length;
    const total = store.projects.length || 1;
    
    const activeBar = document.createElement('div');
    activeBar.className = 'chart-bar';
    activeBar.style.height = `${(activeCount / total) * 80}%`;
    activeBar.style.background = 'var(--success)';
    projectsChart.appendChild(activeBar);
    
    const completedBar = document.createElement('div');
    completedBar.className = 'chart-bar';
    completedBar.style.height = `${(completedCount / total) * 80}%`;
    completedBar.style.background = 'var(--info)';
    projectsChart.appendChild(completedBar);
    
    // Completion chart
    const completionChart = document.getElementById("completionChart");
    completionChart.innerHTML = '';
    const completedTasks = store.tasks.filter(t => t.status === "Completed").length;
    const totalTasks = store.tasks.length || 1;
    
    const completionBar = document.createElement('div');
    completionBar.className = 'chart-bar';
    completionBar.style.height = `${(completedTasks / totalTasks) * 80}%`;
    completionBar.style.background = 'var(--brand)';
    completionChart.appendChild(completionBar);
}

// Update client filter dropdown
function updateClientFilter() {
    const clientFilter = document.getElementById("clientFilter");
    const currentValue = clientFilter.value;
    
    // Clear existing options except the first one
    while (clientFilter.options.length > 1) {
        clientFilter.remove(1);
    }
    
    // Add client options
    store.clients.forEach(client => {
        const option = document.createElement("option");
        option.value = client.id;
        option.textContent = client.name;
        clientFilter.appendChild(option);
    });
    
    // Restore previous selection if still valid
    if (store.clients.some(c => c.id === currentValue)) {
        clientFilter.value = currentValue;
    }
}

// ------------ Modal Functions ------------
const modal = document.getElementById("modal");
let editingItem = null;

function openModal(type, id = null){
    editingItem = id ? store[type].find(item => item.id === id) : null;
    modal.classList.add("open");
    document.getElementById("modalTitle").innerText = `${editingItem ? 'Edit' : 'Add'} ${type.slice(0, -1)}`;
    
    let body = "";
    if(type==="clients"){
        body += `<div class="field">
                    <label>Name <span class="required">*</span></label>
                    <input id="fName" class="input" value="${editingItem ? editingItem.name : ''}" required>
                    <div class="error" id="nameError">Please enter a name</div>
                </div>`;
        body += `<div class="field">
                    <label>Email <span class="required">*</span></label>
                    <input id="fEmail" type="email" class="input" value="${editingItem ? editingItem.email : ''}" required>
                    <div class="error" id="emailError">Please enter a valid email</div>
                </div>`;
        body += `<div class="field">
                    <label>Phone</label>
                    <input id="fPhone" class="input" value="${editingItem ? editingItem.phone : ''}">
                </div>`;
    }
    
    if(type==="projects"){
        body += `<div class="field">
                    <label>Name <span class="required">*</span></label>
                    <input id="fName" class="input" value="${editingItem ? editingItem.name : ''}" required>
                    <div class="error" id="nameError">Please enter a project name</div>
                </div>`;
        body += `<div class="field">
                    <label>Client <span class="required">*</span></label>
                    <select id="fClient" class="input" required>
                        <option value="">Select a client</option>
                        ${store.clients.map(c => `<option value="${c.id}" ${editingItem && editingItem.clientId === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
                    </select>
                    <div class="error" id="clientError">Please select a client</div>
                </div>`;
        body += `<div class="field">
                    <label>Status <span class="required">*</span></label>
                    <select id="fStatus" class="input" required>
                        <option value="Planning" ${editingItem && editingItem.status === 'Planning' ? 'selected' : ''}>Planning</option>
                        <option value="Active" ${editingItem && editingItem.status === 'Active' ? 'selected' : ''}>Active</option>
                        <option value="On Hold" ${editingItem && editingItem.status === 'On Hold' ? 'selected' : ''}>On Hold</option>
                        <option value="Completed" ${editingItem && editingItem.status === 'Completed' ? 'selected' : ''}>Completed</option>
                    </select>
                </div>`;
        body += `<div class="field">
                    <label>Budget (R)</label>
                    <input id="fBudget" type="number" class="input" value="${editingItem ? editingItem.budget : ''}">
                </div>`;
    }
    
    if(type==="invoices"){
        body += `<div class="field">
                    <label>Client <span class="required">*</span></label>
                    <select id="fClient" class="input" required>
                        <option value="">Select a client</option>
                        ${store.clients.map(c => `<option value="${c.id}" ${editingItem && editingItem.clientId === c.id ? 'selected' : ''}>${c.name}</option>`).join('')}
                    </select>
                    <div class="error" id="clientError">Please select a client</div>
                </div>`;
        body += `<div class="field">
                    <label>Amount (R) <span class="required">*</span></label>
                    <input id="fAmount" type="number" class="input" value="${editingItem ? editingItem.amount : ''}" required>
                    <div class="error" id="amountError">Please enter a valid amount</div>
                </div>`;
        body += `<div class="field">
                    <label>Status <span class="required">*</span></label>
                    <select id="fStatus" class="input" required>
                        <option value="Draft" ${editingItem && editingItem.status === 'Draft' ? 'selected' : ''}>Draft</option>
                        <option value="Sent" ${editingItem && editingItem.status === 'Sent' ? 'selected' : ''}>Sent</option>
                        <option value="Paid" ${editingItem && editingItem.status === 'Paid' ? 'selected' : ''}>Paid</option>
                        <option value="Overdue" ${editingItem && editingItem.status === 'Overdue' ? 'selected' : ''}>Overdue</option>
                    </select>
                </div>`;
        body += `<div class="field">
                    <label>Due Date</label>
                    <input id="fDueDate" type="date" class="input" value="${editingItem ? editingItem.dueDate : ''}">
                </div>`;
    }
    
    if(type==="tasks"){
        body += `<div class="field">
                    <label>Title <span class="required">*</span></label>
                    <input id="fTitle" class="input" value="${editingItem ? editingItem.title : ''}" required>
                    <div class="error" id="titleError">Please enter a task title</div>
                </div>`;
        body += `<div class="field">
                    <label>Project</label>
                    <select id="fProject" class="input">
                        <option value="">Select a project (optional)</option>
                        ${store.projects.map(p => `<option value="${p.id}" ${editingItem && editingItem.projectId === p.id ? 'selected' : ''}>${p.name}</option>`).join('')}
                    </select>
                </div>`;
        body += `<div class="field">
                    <label>Status <span class="required">*</span></label>
                    <select id="fStatus" class="input" required>
                        <option value="Open" ${editingItem && editingItem.status === 'Open' ? 'selected' : ''}>Open</option>
                        <option value="In Progress" ${editingItem && editingItem.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                        <option value="Completed" ${editingItem && editingItem.status === 'Completed' ? 'selected' : ''}>Completed</option>
                    </select>
                </div>`;
        body += `<div class="field">
                    <label>Due Date</label>
                    <input id="fDueDate" type="date" class="input" value="${editingItem ? editingItem.dueDate : ''}">
                </div>`;
    }
    
    document.getElementById("modalBody").innerHTML = body;

    document.getElementById("saveBtn").onclick = ()=>{
        if(validateForm(type)){
            if(type==="clients"){
                const clientData = {
                    id: editingItem ? editingItem.id : uid(),
                    name: document.getElementById("fName").value,
                    email: document.getElementById("fEmail").value,
                    phone: document.getElementById("fPhone").value
                };
                
                if (editingItem) {
                    const index = store.clients.findIndex(c => c.id === editingItem.id);
                    store.clients[index] = clientData;
                } else {
                    store.clients.push(clientData);
                }
            }
            
            if(type==="projects"){
                const projectData = {
                    id: editingItem ? editingItem.id : uid(),
                    name: document.getElementById("fName").value,
                    clientId: document.getElementById("fClient").value,
                    status: document.getElementById("fStatus").value,
                    budget: document.getElementById("fBudget").value
                };
                
                if (editingItem) {
                    const index = store.projects.findIndex(p => p.id === editingItem.id);
                    store.projects[index] = projectData;
                } else {
                    store.projects.push(projectData);
                }
            }
            
            if(type==="invoices"){
                const clientId = document.getElementById("fClient").value;
                const client = store.clients.find(c => c.id === clientId);
                
                const invoiceData = {
                    id: editingItem ? editingItem.id : uid(),
                    client: client ? client.name : "Unknown",
                    clientId: clientId,
                    amount: document.getElementById("fAmount").value,
                    status: document.getElementById("fStatus").value,
                    dueDate: document.getElementById("fDueDate").value
                };
                
                if (editingItem) {
                    const index = store.invoices.findIndex(i => i.id === editingItem.id);
                    store.invoices[index] = invoiceData;
                } else {
                    store.invoices.push(invoiceData);
                }
            }
            
            if(type==="tasks"){
                const taskData = {
                    id: editingItem ? editingItem.id : uid(),
                    title: document.getElementById("fTitle").value,
                    projectId: document.getElementById("fProject").value,
                    status: document.getElementById("fStatus").value,
                    dueDate: document.getElementById("fDueDate").value
                };
                
                if (editingItem) {
                    const index = store.tasks.findIndex(t => t.id === editingItem.id);
                    store.tasks[index] = taskData;
                } else {
                    store.tasks.push(taskData);
                }
            }
            
            saveStore(); 
            closeModal();
        }
    };
}

function validateForm(type) {
    let isValid = true;
    
    // Hide all errors first
    document.querySelectorAll('.error').forEach(el => el.classList.remove('show'));
    
    if(type === "clients") {
        if (!document.getElementById("fName").value) {
            document.getElementById("nameError").classList.add('show');
            isValid = false;
        }
        
        const email = document.getElementById("fEmail").value;
        if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            document.getElementById("emailError").classList.add('show');
            isValid = false;
        }
    }
    
    if(type === "projects") {
        if (!document.getElementById("fName").value) {
            document.getElementById("nameError").classList.add('show');
            isValid = false;
        }
        
        if (!document.getElementById("fClient").value) {
            document.getElementById("clientError").classList.add('show');
            isValid = false;
        }
    }
    
    if(type === "invoices") {
        if (!document.getElementById("fClient").value) {
            document.getElementById("clientError").classList.add('show');
            isValid = false;
        }
        
        const amount = document.getElementById("fAmount").value;
        if (!amount || isNaN(amount) || amount <= 0) {
            document.getElementById("amountError").classList.add('show');
            isValid = false;
        }
    }
    
    if(type === "tasks") {
        if (!document.getElementById("fTitle").value) {
            document.getElementById("titleError").classList.add('show');
            isValid = false;
        }
    }
    
    return isValid;
}

function closeModal(){ 
    modal.classList.remove("open"); 
    editingItem = null;
}

function editItem(type, id) {
    openModal(type, id);
}

// ------------ Confirmation Modal ------------
const confirmModal = document.getElementById("confirmModal");
let itemToDelete = null;
let typeToDelete = null;

function confirmDelete(type, id, name) {
    typeToDelete = type;
    itemToDelete = id;
    
    document.getElementById("confirmTitle").textContent = `Delete ${type.slice(0, -1)}?`;
    document.getElementById("confirmMessage").textContent = `Are you sure you want to delete "${name}"? This action cannot be undone.`;
    
    confirmModal.classList.add("open");
}

function closeConfirmModal() {
    confirmModal.classList.remove("open");
    typeToDelete = null;
    itemToDelete = null;
}

function deleteItem() {
    if (typeToDelete && itemToDelete) {
        const index = store[typeToDelete].findIndex(item => item.id === itemToDelete);
        if (index !== -1) {
            store[typeToDelete].splice(index, 1);
            saveStore();
        }
    }
    closeConfirmModal();
}

document.getElementById("confirmActionBtn").onclick = deleteItem;

// ------------ Event Listeners ------------
document.getElementById("addBtn").onclick = ()=>openModal(currentTab);

document.getElementById("searchBox").addEventListener("input", render);
document.getElementById("statusFilter").addEventListener("change", render);
document.getElementById("clientFilter").addEventListener("change", render);

// ------------ Seed / Export / Import / Wipe ------------
document.getElementById("seedBtn").onclick = ()=>{
    store = {
        clients:[
            {id:uid(), name:"Acme Co", email:"hello@acme.com", phone:"082 123 4567"},
            {id:uid(), name:"XYZ Corporation", email:"contact@xyz.com", phone:"083 456 7890"},
            {id:uid(), name:"ABC Enterprises", email:"info@abc.com", phone:"081 987 6543"}
        ],
        projects:[
            {id:uid(), name:"Website Redesign", clientId: store.clients[0]?.id || uid(), status:"Active", budget:50000},
            {id:uid(), name:"Mobile App Development", clientId: store.clients[1]?.id || uid(), status:"Planning", budget:75000},
            {id:uid(), name:"E-commerce Platform", clientId: store.clients[2]?.id || uid(), status:"Completed", budget:120000}
        ],
        invoices:[
            {id:uid(), client:"Acme Co", clientId: store.clients[0]?.id || uid(), amount:15000, status:"Paid", dueDate:"2023-06-15"},
            {id:uid(), client:"XYZ Corporation", clientId: store.clients[1]?.id || uid(), amount:25000, status:"Sent", dueDate:"2023-07-20"},
            {id:uid(), client:"ABC Enterprises", clientId: store.clients[2]?.id || uid(), amount:18000, status:"Overdue", dueDate:"2023-05-10"}
        ],
        tasks:[
            {id:uid(), title:"Wireframes", projectId: store.projects[0]?.id || uid(), status:"Completed", dueDate:"2023-04-15"},
            {id:uid(), title:"API Development", projectId: store.projects[1]?.id || uid(), status:"In Progress", dueDate:"2023-06-30"},
            {id:uid(), title:"Testing", projectId: store.projects[2]?.id || uid(), status:"Open", dueDate:"2023-05-25"}
        ]
    };
    saveStore();
};

document.getElementById("clearBtn").onclick = ()=>{ 
    if(confirm("Are you sure you want to erase all data? This cannot be undone.")){ 
        store={clients:[],projects:[],invoices:[],tasks:[]}; 
        saveStore(); 
    }
};

document.getElementById("exportBtn").onclick = ()=>{
    const blob = new Blob([JSON.stringify(store,null,2)],{type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download="clientops.json";a.click();
    URL.revokeObjectURL(url);
};

document.getElementById("importFile").onchange = e=>{
    const file = e.target.files[0];
    if(!file) return;
    const reader=new FileReader();
    reader.onload = ev=>{ 
        try {
            const importedData = JSON.parse(ev.target.result);
            if (importedData.clients && importedData.projects && importedData.invoices && importedData.tasks) {
                store = importedData;
                saveStore(); 
            } else {
                alert("Invalid data format. Please import a valid ClientOps backup file.");
            }
        } catch (error) {
            alert("Error parsing the file. Please make sure it's a valid JSON file.");
        }
    };
    reader.readAsText(file);
};

// ------------ Init ------------
updateCounts();
render();