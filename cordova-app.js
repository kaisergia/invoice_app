// Cordova-adapted Invoice App for Android

// Application State
let appState = {
    apartment: null,
    tenantId: null,
    tenantName: null,
    tenantEmail: null,
    billDate: null,
    items: [],
    currentFolderPath: null,
    tenants: []
};

// DOM Elements
let setupSection, invoiceSection, apartmentSelect, tenantSelect, billDateInput, proceedBtn, backBtn;
let descriptionInput, amountInput, addItemBtn, invoiceTableBody, totalAmount, displayDate;
let savePdfBtn, savePngBtn, backBtn2, displayApartment, displayTenant;
let successModal, successMessage, closeModalBtn;
let tenantFormName, tenantRegistrationDate, tenantPhone, tenantFacebookName, tenantFacebookLink, tenantEmail, addTenantBtn, tenantsListContainer;
let tabBtns;
let fileMessageContainer, fileMessage;

let fileSystem = null;
let filesDir = null;

// Wait for Cordova to be ready
document.addEventListener('deviceready', function() {
    console.log('✓ Cordova ready');
    initializeCordova();
}, false);

// Initialize Cordova file system
function initializeCordova() {
    console.log('Checking for file system support...');
    console.log('cordova.file available:', !!cordova.file);
    console.log('cordova.file.documentsDirectory:', cordova.file?.documentsDirectory);
    
    // Check if file system is available
    if (!cordova.file || !cordova.file.documentsDirectory) {
        console.warn('File system not available, using fallback');
        initializeApp();
        return;
    }
    
    window.resolveLocalFileSystemURL(cordova.file.documentsDirectory, function(dirEntry) {
        filesDir = dirEntry;
        console.log('✓ Documents directory:', filesDir.nativeURL);
        initializeApp();
    }, function(err) {
        console.error('File system error:', err);
        console.warn('Continuing without file system...');
        initializeApp();
    });
}

// Initialize app
function initializeApp() {
    console.log('Initializing app...');

    // Get DOM Elements
    setupSection = document.getElementById('setupSection');
    invoiceSection = document.getElementById('invoiceSection');
    apartmentSelect = document.getElementById('apartmentSelect');
    tenantSelect = document.getElementById('tenantSelect');
    billDateInput = document.getElementById('billDate');
    proceedBtn = document.getElementById('proceedBtn');
    backBtn = document.getElementById('backBtn');
    descriptionInput = document.getElementById('description');
    amountInput = document.getElementById('amount');
    addItemBtn = document.getElementById('addItemBtn');
    invoiceTableBody = document.getElementById('invoiceTableBody');
    totalAmount = document.getElementById('totalAmount');
    savePdfBtn = document.getElementById('savePdfBtn');
    savePngBtn = document.getElementById('savePngBtn');
    displayDate = document.getElementById('displayDate');
    displayApartment = document.getElementById('displayApartment');
    displayTenant = document.getElementById('displayTenant');
    successModal = document.getElementById('successModal');
    successMessage = document.getElementById('successMessage');
    closeModalBtn = document.getElementById('closeModalBtn');
    fileMessageContainer = document.getElementById('fileMessageContainer');
    fileMessage = document.getElementById('fileMessage');
    
    // Tenant management DOM
    tenantFormName = document.getElementById('tenantFormName');
    tenantRegistrationDate = document.getElementById('tenantRegistrationDate');
    tenantPhone = document.getElementById('tenantPhone');
    tenantFacebookName = document.getElementById('tenantFacebookName');
    tenantFacebookLink = document.getElementById('tenantFacebookLink');
    tenantEmail = document.getElementById('tenantEmail');
    addTenantBtn = document.getElementById('addTenantBtn');
    tenantsListContainer = document.getElementById('tenantsListContainer');
    tabBtns = document.querySelectorAll('.tab-btn');

    console.log('✓ DOM elements loaded');

    // Event Listeners
    proceedBtn.addEventListener('click', proceedToInvoice);
    backBtn.addEventListener('click', backToSetup);
    addItemBtn.addEventListener('click', addItem);
    savePdfBtn.addEventListener('click', savePDF);
    savePngBtn.addEventListener('click', savePNG);
    
    const emailPngBtn = document.getElementById('emailPngBtn');
    if (emailPngBtn) {
        emailPngBtn.addEventListener('click', emailInvoice);
    }
    
    addTenantBtn.addEventListener('click', addTenant);

    // Tab navigation - add both click and touchend for better Android support
    console.log('Tab buttons found:', tabBtns.length);
    if (tabBtns.length === 0) {
        console.error('ERROR: No tab buttons found! Check HTML for .tab-btn class');
    }
    tabBtns.forEach((btn, index) => {
        console.log('Attaching events to tab button', index, ':', btn.getAttribute('data-tab'));
        btn.addEventListener('click', switchTab);
        btn.addEventListener('touchend', function(e) {
            console.log('Touch event on tab button:', e.target.getAttribute('data-tab'));
            switchTab(e);
        });
    });

    // Input validation listeners
    apartmentSelect.addEventListener('change', validateForm);
    tenantSelect.addEventListener('change', validateForm);
    billDateInput.addEventListener('change', validateForm);
    descriptionInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addItem();
    });
    amountInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') addItem();
    });

    console.log('✓ Event listeners attached');

    // Load tenants and initialize
    loadTenants().then(() => {
        validateForm();
        console.log('✓ App initialized successfully');
    });
}

// Load tenants from local storage
async function loadTenants() {
    try {
        const tenantsJson = localStorage.getItem('tenants');
        if (tenantsJson) {
            appState.tenants = JSON.parse(tenantsJson);
        } else {
            appState.tenants = [];
        }
        populateTenantDropdown();
        displayTenantsList();
    } catch (error) {
        console.error('Error loading tenants:', error);
    }
}

// Populate tenant dropdown
function populateTenantDropdown() {
    tenantSelect.innerHTML = '<option value="">-- Select Tenant --</option>';
    appState.tenants.forEach(tenant => {
        const option = document.createElement('option');
        option.value = tenant.id;
        option.textContent = tenant.name;
        tenantSelect.appendChild(option);
    });
}

// Display tenants list
function displayTenantsList() {
    if (appState.tenants.length === 0) {
        tenantsListContainer.innerHTML = '<p class="empty-message">No tenants registered yet.</p>';
        return;
    }

    tenantsListContainer.innerHTML = appState.tenants.map(tenant => `
        <div class="tenant-card">
            <div class="tenant-info">
                <h4>${escapeHtml(tenant.name)}</h4>
                <p><strong>Phone:</strong> ${escapeHtml(tenant.phone)}</p>
                <p><strong>Email:</strong> ${escapeHtml(tenant.email)}</p>
                <p><strong>Registered:</strong> ${new Date(tenant.registrationDate).toLocaleDateString()}</p>
                ${tenant.facebookName ? `<p><strong>Facebook:</strong> ${escapeHtml(tenant.facebookName)}</p>` : ''}
            </div>
            <div class="tenant-actions">
                <button class="btn btn-edit btn-sm" onclick="openEditTenant('${tenant.id}')">Edit</button>
                <button class="btn btn-delete btn-sm" onclick="deleteTenant('${tenant.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

// Add new tenant
function addTenant() {
    const name = tenantFormName.value.trim();
    const registrationDate = tenantRegistrationDate.value;
    const phone = tenantPhone.value.trim();
    const facebookName = tenantFacebookName.value.trim();
    const facebookLink = tenantFacebookLink.value.trim();
    const email = tenantEmail.value.trim();

    if (!name || !registrationDate || !phone || !email) {
        alert('Please fill in all required fields (Name, Registration Date, Phone, Email)');
        return;
    }

    if (!email.includes('@')) {
        alert('Please enter a valid email address');
        return;
    }

    const newTenant = {
        id: Date.now().toString(),
        name,
        registrationDate,
        phone,
        facebookName,
        facebookLink,
        email
    };

    appState.tenants.push(newTenant);
    saveTenants();

    // Clear form
    tenantFormName.value = '';
    tenantRegistrationDate.value = '';
    tenantPhone.value = '';
    tenantFacebookName.value = '';
    tenantFacebookLink.value = '';
    tenantEmail.value = '';

    populateTenantDropdown();
    displayTenantsList();
    showSuccessModal('Tenant added successfully!');
}

// Open edit tenant modal
function openEditTenant(tenantId) {
    const tenant = appState.tenants.find(t => t.id === tenantId);
    if (!tenant) return;

    document.getElementById('editTenantId').value = tenantId;
    document.getElementById('editTenantName').value = tenant.name;
    document.getElementById('editTenantRegistrationDate').value = tenant.registrationDate;
    document.getElementById('editTenantPhone').value = tenant.phone;
    document.getElementById('editTenantFacebookName').value = tenant.facebookName;
    document.getElementById('editTenantFacebookLink').value = tenant.facebookLink;
    document.getElementById('editTenantEmail').value = tenant.email;

    document.getElementById('editTenantModal').classList.remove('hidden');
}

// Close edit tenant modal
function closeEditTenantModal() {
    document.getElementById('editTenantModal').classList.add('hidden');
}

// Save edited tenant
function saveEditTenant() {
    const tenantId = document.getElementById('editTenantId').value;
    const name = document.getElementById('editTenantName').value.trim();
    const registrationDate = document.getElementById('editTenantRegistrationDate').value;
    const phone = document.getElementById('editTenantPhone').value.trim();
    const facebookName = document.getElementById('editTenantFacebookName').value.trim();
    const facebookLink = document.getElementById('editTenantFacebookLink').value.trim();
    const email = document.getElementById('editTenantEmail').value.trim();

    if (!name || !registrationDate || !phone || !email) {
        alert('Please fill in all required fields');
        return;
    }

    if (!email.includes('@')) {
        alert('Please enter a valid email address');
        return;
    }

    const tenantIndex = appState.tenants.findIndex(t => t.id === tenantId);
    if (tenantIndex !== -1) {
        appState.tenants[tenantIndex] = {
            id: tenantId,
            name,
            registrationDate,
            phone,
            facebookName,
            facebookLink,
            email
        };

        saveTenants();
        populateTenantDropdown();
        displayTenantsList();
        closeEditTenantModal();
        showSuccessModal('Tenant updated successfully!');
    }
}

// Delete tenant
function deleteTenant(tenantId) {
    if (confirm('Are you sure you want to delete this tenant?')) {
        appState.tenants = appState.tenants.filter(t => t.id !== tenantId);
        saveTenants();
        populateTenantDropdown();
        displayTenantsList();
        showSuccessModal('Tenant deleted successfully!');
    }
}

// Save tenants to localStorage
function saveTenants() {
    localStorage.setItem('tenants', JSON.stringify(appState.tenants));
}

// Tab switching
function switchTab(e) {
    console.log('switchTab called, event type:', e.type);
    
    // Handle both click and touch events
    let target = e.target;
    if (e.type === 'touchend') {
        e.preventDefault();
    }
    
    const tabName = target.getAttribute('data-tab');
    console.log('Tab name from data-tab:', tabName);
    
    if (!tabName) {
        console.error('No data-tab attribute found on:', target);
        return;
    }
    
    console.log('Switching to tab:', tabName);
    
    // Update active tab button
    const tabBtns = document.querySelectorAll('.tab-btn');
    console.log('Found tab buttons:', tabBtns.length);
    tabBtns.forEach(btn => btn.classList.remove('active'));
    target.classList.add('active');
    console.log('Button active class updated');
    
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    console.log('Found tab contents:', tabContents.length);
    tabContents.forEach(content => {
        content.classList.add('hidden');
        content.classList.remove('active');
    });
    
    // Show selected tab content
    if (tabName === 'invoice') {
        const invoiceTab = document.getElementById('invoiceTab');
        console.log('Invoice tab element found:', !!invoiceTab);
        if (invoiceTab) {
            invoiceTab.classList.remove('hidden');
            invoiceTab.classList.add('active');
            console.log('✓ Invoice tab shown');
        }
    } else if (tabName === 'tenants') {
        const tenantsTab = document.getElementById('tenantsTab');
        console.log('Tenants tab element found:', !!tenantsTab);
        if (tenantsTab) {
            tenantsTab.classList.remove('hidden');
            tenantsTab.classList.add('active');
            console.log('✓ Tenants tab shown');
        }
    }
    
    console.log('Tab switch completed:', tabName);
}

// Proceed to invoice
function proceedToInvoice() {
    if (!validateForm()) return;

    appState.apartment = apartmentSelect.value;
    appState.tenantId = tenantSelect.value;
    appState.billDate = billDateInput.value;

    const tenant = appState.tenants.find(t => t.id === appState.tenantId);
    appState.tenantName = tenant ? tenant.name : 'Unknown';
    appState.tenantEmail = tenant ? tenant.email : '';

    displayApartment.textContent = appState.apartment;
    displayTenant.textContent = appState.tenantName;
    displayDate.textContent = new Date(appState.billDate).toLocaleDateString();

    setupSection.style.display = 'none';
    invoiceSection.style.display = 'block';
    appState.items = [];
    updateTable();
}

// Back to setup
function backToSetup() {
    setupSection.style.display = 'block';
    invoiceSection.style.display = 'none';
    appState.items = [];
    descriptionInput.value = '';
    amountInput.value = '';
    updateTable();
}

// Validate form
function validateForm() {
    const isValid = apartmentSelect.value && tenantSelect.value && billDateInput.value;
    proceedBtn.disabled = !isValid;
    return isValid;
}

// Add item to invoice
function addItem() {
    const description = descriptionInput.value.trim();
    const amountNum = parseFloat(amountInput.value);

    if (!description || !amountInput.value || amountNum === 0) {
        alert('Please enter a valid description and amount (non-zero)');
        return;
    }

    appState.items.push({
        description,
        amount: amountNum
    });

    descriptionInput.value = '';
    amountInput.value = '';
    updateTable();
}

// Update invoice table
function updateTable() {
    invoiceTableBody.innerHTML = appState.items.map((item, index) => `
        <tr>
            <td>${escapeHtml(item.description)}</td>
            <td ${item.amount < 0 ? 'style="color: #ff6b6b; font-weight: bold;"' : ''}>
                ₱${Math.abs(item.amount).toFixed(2)}${item.amount < 0 ? ' (Credit)' : ''}
            </td>
            <td>
                <button class="btn btn-delete btn-sm" onclick="removeItem(${index})">Remove</button>
            </td>
        </tr>
    `).join('');

    const total = appState.items.reduce((sum, item) => sum + item.amount, 0);
    totalAmount.textContent = total.toFixed(2);
}

// Remove item
function removeItem(index) {
    appState.items.splice(index, 1);
    updateTable();
}

// Create invoice HTML
function createInvoiceHTML() {
    const itemsHTML = appState.items.map(item => `
        <tr>
            <td>${escapeHtml(item.description)}</td>
            <td style="${item.amount < 0 ? 'color: #ff6b6b; font-weight: bold;' : ''}">
                ₱${Math.abs(item.amount).toFixed(2)}
            </td>
        </tr>
    `).join('');

    const total = appState.items.reduce((sum, item) => sum + item.amount, 0);

    return `
    <html>
    <head>
        <style>
            body { font-family: Arial, sans-serif; padding: 20px; background: white; }
            .invoice { max-width: 600px; margin: 0 auto; }
            .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #0066cc; padding-bottom: 15px; }
            .header h1 { color: #0066cc; margin: 0; }
            .details { margin: 20px 0; }
            .details p { margin: 8px 0; }
            table { width: 100%; border-collapse: collapse; margin: 20px 0; }
            th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
            th { background: #f0f7ff; color: #0066cc; font-weight: bold; }
            .total { font-size: 18px; font-weight: bold; color: #0066cc; text-align: right; margin-top: 20px; }
        </style>
    </head>
    <body>
        <div class="invoice">
            <div class="header">
                <h1>${escapeHtml(appState.apartment)}</h1>
            </div>
            <div class="details">
                <p><strong>Bill To:</strong> ${escapeHtml(appState.tenantName)}</p>
                <p><strong>Bill Date:</strong> ${new Date(appState.billDate).toLocaleDateString()}</p>
            </div>
            <table>
                <thead>
                    <tr>
                        <th>Description</th>
                        <th>Amount</th>
                    </tr>
                </thead>
                <tbody>
                    ${itemsHTML}
                </tbody>
            </table>
            <div class="total">Total: ₱${total.toFixed(2)}</div>
        </div>
    </body>
    </html>
    `;
}

// Save as PDF
async function savePDF() {
    if (appState.items.length === 0) {
        alert('Please add items to the invoice first');
        return;
    }

    if (!filesDir) {
        alert('File system not available on this device');
        return;
    }

    const date = new Date(appState.billDate).toLocaleDateString('en-CA').replace(/\//g, '-');
    const filename = `Invoice_${appState.apartment}_${date}.pdf`;

    try {
        const html = createInvoiceHTML();
        const pdf = html2pdf().set({
            margin: 10,
            filename: filename,
            image: { type: 'png', quality: 0.98 },
            html2canvas: { scale: 2 },
            jsPDF: { orientation: 'portrait', unit: 'mm', format: 'a4' }
        }).outputPdf();

        // Save to Documents folder
        filesDir.getFile(filename, { create: true }, function(fileEntry) {
            fileEntry.createWriter(function(fileWriter) {
                const blob = new Blob([pdf], { type: 'application/pdf' });
                fileWriter.write(blob);
                showFileMessage(`✓ PDF saved to Documents: ${filename}`);
            });
        });
    } catch (error) {
        console.error('PDF error:', error);
        alert('Error saving PDF: ' + error.message);
    }
}

// Save as PNG
async function savePNG() {
    if (appState.items.length === 0) {
        alert('Please add items to the invoice first');
        return;
    }

    const date = new Date(appState.billDate).toLocaleDateString('en-CA').replace(/\//g, '-');
    const filename = `Invoice_${appState.apartment}_${date}.png`;

    try {
        const element = document.createElement('div');
        element.innerHTML = createInvoiceHTML();
        element.style.padding = '20px';
        element.style.backgroundColor = 'white';

        const canvas = await html2canvas(element, { backgroundColor: '#ffffff' });
        const imageDataUrl = canvas.toDataURL('image/png');
        
        if (filesDir) {
            // Save to file system
            filesDir.getFile(filename, { create: true }, function(fileEntry) {
                fileEntry.createWriter(function(fileWriter) {
                    const arr = imageDataUrl.split(',');
                    const bstr = atob(arr[1]);
                    const n = bstr.length;
                    const u8arr = new Uint8Array(n);
                    for (let i = 0; i < n; i++) {
                        u8arr[i] = bstr.charCodeAt(i);
                    }
                    fileWriter.write(new Blob([u8arr], { type: 'image/png' }));
                    showFileMessage(`✓ PNG saved to Documents: ${filename}`);
                });
            });
        } else {
            // Fallback: Download as blob
            const link = document.createElement('a');
            link.href = imageDataUrl;
            link.download = filename;
            link.click();
            showFileMessage(`✓ PNG downloaded: ${filename}`);
        }
    } catch (error) {
        console.error('PNG error:', error);
        alert('Error saving PNG: ' + error.message);
    }
}

// Send invoice via email
async function emailInvoice() {
    if (appState.items.length === 0) {
        alert('Please add items to the invoice first');
        return;
    }

    if (!appState.tenantEmail) {
        alert('Tenant email address not found');
        return;
    }

    // Generate PNG invoice
    const date = new Date(appState.billDate).toLocaleDateString('en-CA').replace(/\//g, '-');
    const filename = `Invoice_${appState.apartment}_${date}.png`;

    try {
        const element = document.createElement('div');
        element.innerHTML = createInvoiceHTML();
        element.style.padding = '20px';
        element.style.backgroundColor = 'white';

        const canvas = await html2canvas(element, { backgroundColor: '#ffffff' });
        const imageDataUrl = canvas.toDataURL('image/png');
        
        const total = appState.items.reduce((sum, item) => sum + item.amount, 0);
        const subject = `Invoice for ${appState.apartment} - ${new Date(appState.billDate).toLocaleDateString()}`;
        const body = `Hi ${appState.tenantName},\n\nPlease find your invoice attached.\n\nLocation: ${appState.apartment}\nTotal Amount: ₱${total.toFixed(2)}\nBill Date: ${new Date(appState.billDate).toLocaleDateString()}\n\nThank you!`;
        
        // Check if file system is available for attachment
        if (filesDir) {
            // Save PNG and send with attachment
            filesDir.getFile(filename, { create: true }, function(fileEntry) {
                fileEntry.createWriter(function(fileWriter) {
                    const arr = imageDataUrl.split(',');
                    const bstr = atob(arr[1]);
                    const n = bstr.length;
                    const u8arr = new Uint8Array(n);
                    for (let i = 0; i < n; i++) {
                        u8arr[i] = bstr.charCodeAt(i);
                    }
                    const blob = new Blob([u8arr], { type: 'image/png' });
                    fileWriter.write(blob);

                    // Send email with attachment
                    const attachmentPath = fileEntry.nativeURL;

                    if (cordova.plugins && cordova.plugins.email) {
                        cordova.plugins.email.open({
                            to: appState.tenantEmail,
                            subject: subject,
                            body: body,
                            attachments: [attachmentPath],
                            isHtml: false
                        }, function() {
                            console.log('Email composer opened');
                        }, function() {
                            console.log('Email cancelled');
                        });
                    } else {
                        alert('Email plugin not available');
                    }
                });
            });
        } else {
            // Fallback: Open email without attachment (file system not available)
            console.log('File system not available, sending email without attachment');
            if (cordova.plugins && cordova.plugins.email) {
                cordova.plugins.email.open({
                    to: appState.tenantEmail,
                    subject: subject,
                    body: body,
                    isHtml: false
                }, function() {
                    console.log('Email composer opened');
                }, function() {
                    console.log('Email cancelled');
                });
            } else {
                // Last resort: mailto intent
                const emailUrl = `mailto:${appState.tenantEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
                window.open(emailUrl);
            }
        }
    } catch (error) {
        console.error('Email error:', error);
        alert('Error preparing email: ' + error.message);
    }
}

// Show file message
function showFileMessage(message) {
    fileMessage.textContent = message;
    fileMessageContainer.style.display = 'block';
    setTimeout(() => {
        fileMessageContainer.style.display = 'none';
    }, 5000);
}

// Show success modal
function showSuccessModal(message) {
    successMessage.textContent = message;
    successModal.classList.remove('hidden');
}

// Close modal
function closeModal() {
    successModal.classList.add('hidden');
}

// Escape HTML
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
