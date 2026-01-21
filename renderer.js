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

// DOM Elements (will be populated in initializeApp)
let setupSection, invoiceSection, apartmentSelect, tenantSelect, billDateInput, proceedBtn, backBtn;
let descriptionInput, amountInput, addItemBtn, invoiceTableBody, totalAmount;
let savePdfBtn, savePngBtn, emailPngBtn, viewFolderBtn, displayApartment, displayTenant;
let successModal, successMessage, closeModalBtn;
let tenantFormName, tenantRegistrationDate, tenantPhone, tenantFacebookName, tenantFacebookLink, tenantEmail, addTenantBtn, tenantsListContainer;
let tabBtns;

// Wait for Electron API
function waitForAPI() {
    return new Promise((resolve) => {
        if (window.electronAPI) {
            console.log('✓ electronAPI available');
            resolve();
        } else {
            console.log('⏳ Waiting for electronAPI...');
            const checkInterval = setInterval(() => {
                if (window.electronAPI) {
                    console.log('✓ electronAPI ready');
                    clearInterval(checkInterval);
                    resolve();
                }
            }, 100);
        }
    });
}

// Initialize app after API is ready
waitForAPI().then(() => {
    console.log('API ready, initializing app...');
    return initializeApp();
});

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
    emailPngBtn = document.getElementById('emailPngBtn');
    viewFolderBtn = document.getElementById('viewFolderBtn');
    displayApartment = document.getElementById('displayApartment');
    displayTenant = document.getElementById('displayTenant');
    successModal = document.getElementById('successModal');
    successMessage = document.getElementById('successMessage');
    closeModalBtn = document.getElementById('closeModalBtn');
    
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
    emailPngBtn.addEventListener('click', emailPNG);
    viewFolderBtn.addEventListener('click', viewFolder);
    closeModalBtn.addEventListener('click', closeModal);
    addTenantBtn.addEventListener('click', addTenant);

    // Tab navigation
    tabBtns.forEach(btn => {
        console.log('Attaching click listener to tab button:', btn.textContent);
        btn.addEventListener('click', switchTab);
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

    // Load tenants and initialize - return promise for async flow
    return loadTenants().then(() => {
        validateForm();
        console.log('✓ App initialized successfully');
    });
}

// Load tenants from file
async function loadTenants() {
    try {
        const result = await window.electronAPI.loadTenants();
        if (result && result.tenants) {
            appState.tenants = result.tenants;
            populateTenantDropdown();
            displayTenantsList();
        }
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
                ${tenant.facebookName ? `<p><strong>Facebook:</strong> <a href="${escapeHtml(tenant.facebookLink)}" target="_blank">${escapeHtml(tenant.facebookName)}</a></p>` : ''}
            </div>
            <div class="tenant-actions">
                <button class="btn btn-edit btn-sm" onclick="openEditTenant('${tenant.id}')">Edit</button>
                <button class="btn btn-delete btn-sm" onclick="deleteTenant('${tenant.id}')">Delete</button>
            </div>
        </div>
    `).join('');
}

// Add new tenant
async function addTenant() {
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

    // Basic email validation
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

    try {
        const result = await window.electronAPI.saveTenant(newTenant);
        if (result && result.success) {
            appState.tenants.push(newTenant);
            populateTenantDropdown();
            displayTenantsList();
            
            // Clear form
            tenantFormName.value = '';
            tenantRegistrationDate.value = '';
            tenantPhone.value = '';
            tenantFacebookName.value = '';
            tenantFacebookLink.value = '';
            tenantEmail.value = '';
            
            showSuccessModal('Tenant registered successfully!');
        } else {
            alert(`Error: ${result?.error || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Error adding tenant:', error);
        alert(`Error: ${error.message}`);
    }
}

// Open edit tenant modal
function openEditTenant(tenantId) {
    const tenant = appState.tenants.find(t => t.id === tenantId);
    if (!tenant) return;

    // Show edit modal and populate with tenant data
    document.getElementById('editTenantModal').classList.remove('hidden');
    document.getElementById('editTenantId').value = tenant.id;
    document.getElementById('editTenantName').value = tenant.name;
    document.getElementById('editTenantRegistrationDate').value = tenant.registrationDate;
    document.getElementById('editTenantPhone').value = tenant.phone;
    document.getElementById('editTenantFacebookName').value = tenant.facebookName || '';
    document.getElementById('editTenantFacebookLink').value = tenant.facebookLink || '';
    document.getElementById('editTenantEmail').value = tenant.email;
}

// Close edit tenant modal
function closeEditTenantModal() {
    document.getElementById('editTenantModal').classList.add('hidden');
}

// Save edited tenant
async function saveEditTenant() {
    const tenantId = document.getElementById('editTenantId').value;
    const name = document.getElementById('editTenantName').value.trim();
    const registrationDate = document.getElementById('editTenantRegistrationDate').value;
    const phone = document.getElementById('editTenantPhone').value.trim();
    const facebookName = document.getElementById('editTenantFacebookName').value.trim();
    const facebookLink = document.getElementById('editTenantFacebookLink').value.trim();
    const email = document.getElementById('editTenantEmail').value.trim();

    if (!name || !registrationDate || !phone || !email) {
        alert('Please fill in all required fields (Name, Registration Date, Phone, Email)');
        return;
    }

    if (!email.includes('@')) {
        alert('Please enter a valid email address');
        return;
    }

    const updatedTenant = {
        id: tenantId,
        name,
        registrationDate,
        phone,
        facebookName,
        facebookLink,
        email
    };

    try {
        const result = await window.electronAPI.updateTenant(updatedTenant);
        if (result && result.success) {
            // Update in appState
            const index = appState.tenants.findIndex(t => t.id === tenantId);
            if (index !== -1) {
                appState.tenants[index] = updatedTenant;
            }
            populateTenantDropdown();
            displayTenantsList();
            closeEditTenantModal();
            showSuccessModal('Tenant updated successfully!');
        } else {
            alert(`Error: ${result?.error || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Error updating tenant:', error);
        alert(`Error: ${error.message}`);
    }
}

// Delete tenant
async function deleteTenant(tenantId) {
    if (!confirm('Are you sure you want to delete this tenant?')) {
        return;
    }

    try {
        const result = await window.electronAPI.deleteTenant(tenantId);
        if (result && result.success) {
            appState.tenants = appState.tenants.filter(t => t.id !== tenantId);
            populateTenantDropdown();
            displayTenantsList();
            showSuccessModal('Tenant deleted successfully!');
        } else {
            alert(`Error: ${result?.error || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Error deleting tenant:', error);
        alert(`Error: ${error.message}`);
    }
}

// Switch tabs
function switchTab(e) {
    console.log('switchTab called', e.target);
    const tabName = e.target.dataset.tab;
    console.log('Tab name:', tabName);
    
    // Update active tab button
    tabBtns.forEach(btn => btn.classList.remove('active'));
    e.target.classList.add('active');
    console.log('Active button updated');
    
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    console.log('Found tab contents:', tabContents.length);
    tabContents.forEach(content => content.classList.add('hidden'));
    
    // Show selected tab content
    if (tabName === 'invoice') {
        console.log('Showing invoice tab');
        document.getElementById('invoiceTab').classList.remove('hidden');
    } else if (tabName === 'tenants') {
        console.log('Showing tenants tab');
        document.getElementById('tenantsTab').classList.remove('hidden');
    }
    console.log('switchTab completed');
}

// Proceed to Invoice
function proceedToInvoice() {
    console.log('proceedToInvoice clicked');
    console.log('Location:', apartmentSelect?.value);
    console.log('Tenant ID:', tenantSelect?.value);
    console.log('Bill Date:', billDateInput?.value);

    const apartment = apartmentSelect.value;
    const tenantId = tenantSelect.value;
    const billDate = billDateInput.value;

    if (!apartment || !tenantId || !billDate) {
        alert('Please fill in all fields');
        return;
    }

    // Find selected tenant
    const selectedTenant = appState.tenants.find(t => t.id === tenantId);
    if (!selectedTenant) {
        alert('Tenant not found');
        return;
    }

    appState.apartment = apartment;
    appState.tenantId = tenantId;
    appState.tenantName = selectedTenant.name;
    appState.tenantEmail = selectedTenant.email;
    appState.billDate = billDate;

    displayApartment.textContent = apartment;
    displayTenant.textContent = selectedTenant.name;

    setupSection.classList.add('hidden');
    invoiceSection.classList.remove('hidden');
    appState.items = [];
    updateTable();

    console.log('✓ Switched to invoice section');
}

// Back to Setup
function backToSetup() {
    if (appState.items.length > 0 && !confirm('You have unsaved items. Are you sure?')) {
        return;
    }

    invoiceSection.classList.add('hidden');
    setupSection.classList.remove('hidden');
    appState.items = [];
    updateTable();
}

// Add Item to Invoice
function addItem() {
    const description = descriptionInput.value.trim();
    const amount = amountInput.value.trim();

    if (!description || !amount) {
        alert('Please fill in description and amount');
        return;
    }

    const amountNum = parseFloat(amount);
    if (isNaN(amountNum) || amountNum === 0) {
        alert('Please enter a valid amount (use - for credits)');
        return;
    }

    appState.items.push({
        id: Date.now(),
        description,
        amount: amountNum
    });

    descriptionInput.value = '';
    amountInput.value = '';
    descriptionInput.focus();

    updateTable();
}

// Update Invoice Table
function updateTable() {
    if (appState.items.length === 0) {
        invoiceTableBody.innerHTML = '<tr><td colspan="3" class="empty-table"><p>No items added yet. Add items to get started.</p></td></tr>';
        totalAmount.textContent = '₱0.00';
        return;
    }

    invoiceTableBody.innerHTML = appState.items.map(item => `
    <tr>
      <td>${escapeHtml(item.description)}</td>
      <td style="color: ${item.amount < 0 ? '#d9534f' : '#333'}; font-weight: ${item.amount < 0 ? '600' : '500'};">₱${item.amount.toFixed(2)}</td>
      <td>
        <button class="btn-delete" onclick="deleteItem(${item.id})">Delete</button>
      </td>
    </tr>
  `).join('');

    const total = appState.items.reduce((sum, item) => sum + item.amount, 0);
    totalAmount.textContent = `₱${total.toFixed(2)}`;
}

// Delete Item
function deleteItem(id) {
    appState.items = appState.items.filter(item => item.id !== id);
    updateTable();
}

// Validate Form
function validateForm() {
    const isValid = apartmentSelect.value && tenantSelect.value && billDateInput.value;
    proceedBtn.disabled = !isValid;
}

// Save as PDF
async function savePDF() {
    if (appState.items.length === 0) {
        alert('Add items before saving');
        return;
    }

    try {
        console.log('savePDF called. Items:', appState.items.length);

        if (!window.electronAPI || !window.electronAPI.saveInvoice) {
            alert('Error: Electron API not available. Try restarting the app.');
            return;
        }

        const billDate = new Date(appState.billDate);
        const dateStr = billDate.toLocaleDateString().replace(/\//g, '-');
        const fileName = `Invoice_${appState.tenantName}_${dateStr}.pdf`;

        // Create complete styled HTML for export
        const htmlContent = createInvoiceHTML();

        const opt = {
            margin: [8, 8, 8, 8],
            filename: fileName,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
                scale: 2,
                backgroundColor: '#ffffff',
                useCORS: true,
                logging: false,
                allowTaint: true
            },
            jsPDF: {
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4',
                compress: true
            }
        };

        // Generate and download PDF
        html2pdf().set(opt).from(htmlContent).save();

        // Small delay to ensure file is written
        await new Promise(resolve => setTimeout(resolve, 500));

        // Save folder reference
        const result = await window.electronAPI.saveInvoice({
            apartment: appState.apartment,
            tenantName: appState.tenantName,
            format: 'pdf'
        });

        if (result && result.success) {
            appState.currentFolderPath = result.path;
            showSuccessModal(`PDF saved successfully!\n\n📁 ${result.path}`);
        } else {
            console.error('Save result:', result);
            alert(`Error: ${result?.error || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Error saving PDF:', error);
        alert(`Error: ${error.message}`);
    }
}

// Create formatted invoice HTML for export
function createInvoiceHTML() {
    const billDate = new Date(appState.billDate);
    const total = appState.items.reduce((sum, item) => sum + item.amount, 0);

    const itemsHTML = appState.items.map(item => `
    <tr style="border-bottom: 1px solid #e0e0e0;">
      <td style="padding: 14px 12px; text-align: left; font-size: 13px;">${escapeHtml(item.description)}</td>
      <td style="padding: 14px 12px; text-align: right; font-size: 13px; font-weight: 500; color: ${item.amount < 0 ? '#d9534f' : '#333'};">₱${item.amount.toFixed(2)}</td>
    </tr>
  `).join('');

    return `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; background: #ffffff; padding: 40px; width: 800px; box-sizing: border-box;">
      <!-- Header -->
      <div style="margin-bottom: 40px; border-bottom: 3px solid #0066cc; padding-bottom: 20px;">
        <h1 style="margin: 0; color: #0066cc; font-size: 32px; font-weight: bold;">Billing Statement</h1>
        
      </div>
      
      <!-- Invoice Details -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px;">
        <div>
          <h3 style="color: #333; margin: 0 0 20px 0; font-size: 14px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">${escapeHtml(appState.apartment)}</h3>
          <p style="margin: 0 0 5px 0; color: #666; font-size: 12px; text-transform: uppercase; font-weight: 600; letter-spacing: 0.5px;">Bill To:</p>
          <p style="margin: 0; color: #333; font-weight: 600; font-size: 16px;">${escapeHtml(appState.tenantName)}</p>
        </div>
        <div style="text-align: right;">
          <h3 style="color: #333; margin: 0 0 12px 0; font-size: 12px; text-transform: uppercase; font-weight: 700; letter-spacing: 0.5px;">Statement Date</h3>
          <p style="margin: 0; color: #333; font-weight: 600; font-size: 16px;">${billDate.toLocaleDateString()}</p>
        </div>
      </div>
      
      <!-- Items Table -->
      <div style="margin-bottom: 40px;">
        <table style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr style="background: #e6f0ff; border: 2px solid #0066cc;">
              <th style="padding: 14px 12px; text-align: left; color: #0066cc; font-weight: 700; font-size: 13px;">Description</th>
              <th style="padding: 14px 12px; text-align: right; color: #0066cc; font-weight: 700; font-size: 13px;">Amount</th>
            </tr>
          </thead>
          <tbody>
            ${itemsHTML}
          </tbody>
        </table>
      </div>
      
      <!-- Total -->
      <div style="display: flex; justify-content: flex-end; margin-bottom: 40px; margin-top: 60px;">
        <div style="background: #e6f0ff; padding: 30px 40px; border: 2px solid #0066cc; border-radius: 8px; text-align: right; min-width: 300px;">
          <div style="font-size: 14px; color: #666; margin-bottom: 15px; font-weight: 500; text-transform: uppercase;">Total Amount Due</div>
          <div style="font-size: 40px; color: #0066cc; font-weight: 700;">₱${total.toFixed(2)}</div>
        </div>
      </div>
      
      <!-- Footer -->
      <div style="border-top: 1px solid #e0e0e0; padding-top: 30px; text-align: center; color: #999; font-size: 11px; margin-top: 80px;">
        <p style="margin: 0; line-height: 1.8;">This is an automatically generated invoice from Margie's Invoice App</p>
      </div>
    </div>
  `;
}

// Save as PNG
async function savePNG() {
    if (appState.items.length === 0) {
        alert('Add items before saving');
        return;
    }

    try {
        console.log('savePNG called. Items:', appState.items.length);

        if (!window.electronAPI || !window.electronAPI.saveInvoice) {
            alert('Error: Electron API not available. Try restarting the app.');
            return;
        }

        const billDate = new Date(appState.billDate);
        const dateStr = billDate.toLocaleDateString().replace(/\//g, '-');
        const fileName = `Invoice_${appState.tenantName}_${dateStr}.png`;

        // Create complete styled HTML for export
        const htmlContent = createInvoiceHTML();

        // Create a temporary container that's visible to html2canvas
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlContent;
        tempDiv.style.position = 'absolute';
        tempDiv.style.left = '0';
        tempDiv.style.top = '0';
        tempDiv.style.zIndex = '-9999';
        tempDiv.style.opacity = '1';
        tempDiv.style.visibility = 'visible';
        document.body.appendChild(tempDiv);

        // Wait longer for rendering
        await new Promise(resolve => setTimeout(resolve, 500));

        console.log('Rendering PNG from:', tempDiv.offsetHeight, 'height');

        const canvas = await html2canvas(tempDiv, {
            scale: 2,
            backgroundColor: '#ffffff',
            useCORS: true,
            logging: true,
            allowTaint: true,
            imageTimeout: 5000,
            foreignObjectRendering: false
        });

        console.log('Canvas created:', canvas.width, 'x', canvas.height);

        // Remove temporary div
        document.body.removeChild(tempDiv);

        const link = document.createElement('a');
        link.href = canvas.toDataURL('image/png');
        link.download = fileName;
        link.click();

        // Save folder reference
        const result = await window.electronAPI.saveInvoice({
            apartment: appState.apartment,
            tenantName: appState.tenantName,
            format: 'png'
        });

        if (result && result.success) {
            appState.currentFolderPath = result.path;
            showSuccessModal(`PNG saved successfully!\n\n📁 ${result.path}`);
        } else {
            console.error('Save result:', result);
            alert(`Error: ${result?.error || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Error saving PNG:', error);
        alert(`Error: ${error.message}`);
    }
}

// Email PNG
async function emailPNG() {
    if (appState.items.length === 0) {
        alert('Add items before sending');
        return;
    }

    if (!appState.tenantEmail) {
        alert('Tenant email not found');
        return;
    }

    try {
        // First save PNG
        const billDate = new Date(appState.billDate);
        const dateStr = billDate.toLocaleDateString().replace(/\//g, '-');
        const fileName = `Invoice_${appState.tenantName}_${dateStr}.png`;

        const htmlContent = createInvoiceHTML();
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = htmlContent;
        tempDiv.style.position = 'absolute';
        tempDiv.style.left = '0';
        tempDiv.style.top = '0';
        tempDiv.style.zIndex = '-9999';
        tempDiv.style.opacity = '1';
        tempDiv.style.visibility = 'visible';
        document.body.appendChild(tempDiv);

        await new Promise(resolve => setTimeout(resolve, 500));

        const canvas = await html2canvas(tempDiv, {
            scale: 2,
            backgroundColor: '#ffffff',
            useCORS: true,
            logging: false,
            allowTaint: true,
            imageTimeout: 5000,
            foreignObjectRendering: false
        });

        document.body.removeChild(tempDiv);

        // Convert canvas to data URL
        const imageData = canvas.toDataURL('image/png');

        // Send email
        const result = await window.electronAPI.sendEmail({
            tenantEmail: appState.tenantEmail,
            tenantName: appState.tenantName,
            apartment: appState.apartment,
            billDate: billDate.toLocaleDateString(),
            total: appState.items.reduce((sum, item) => sum + item.amount, 0),
            imageData: imageData,
            fileName: fileName
        });

        if (result && result.success) {
            showSuccessModal(`Invoice sent to ${appState.tenantEmail}!`);
        } else {
            alert(`Error: ${result?.error || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Error sending email:', error);
        alert(`Error: ${error.message}`);
    }
}

// View Folder
async function viewFolder() {
    if (!appState.currentFolderPath) {
        const path = await window.electronAPI.getInvoicesPath();
        if (!path) {
            alert('Could not determine folder path');
            return;
        }
        appState.currentFolderPath = path;
    }

    const result = await window.electronAPI.openFolder(appState.currentFolderPath);
    if (!result.success) {
        alert(`Error opening folder: ${result.error}`);
    }
}

// Show Success Modal
function showSuccessModal(message) {
    successMessage.textContent = message;
    successModal.classList.remove('hidden');
}

// Close Modal
function closeModal() {
    successModal.classList.add('hidden');
}

// Utility to escape HTML
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}
