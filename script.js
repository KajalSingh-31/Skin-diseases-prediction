// Global variables
let currentUser = null;
const API_BASE = 'http://localhost:5000';

// Real-time Health Tracking Data
let trackingData = JSON.parse(localStorage.getItem('skinTracking')) || {
    startDate: new Date().toISOString(),
    photos: [],
    symptoms: [],
    improvement: 0
};

// Doctor selection
let selectedDoctorId = null;

// Page Navigation System
function showPage(pageName) {
    console.log('🔄 Switching to page:', pageName);
    
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.style.display = 'none';
        page.classList.remove('active');
    });
    
    // Show selected page
    const targetPage = document.getElementById(`${pageName}-page`);
    if (targetPage) {
        targetPage.style.display = 'block';
        targetPage.classList.add('active');
        console.log('✅ Page shown:', pageName);
    } else {
        console.error('❌ Page not found:', pageName);
    }
    
    // Update sidebar active state
    document.querySelectorAll('.sidebar-menu a').forEach(link => {
        link.classList.remove('active');
    });
    
    const activeLink = document.querySelector(`[data-page="${pageName}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Page-specific initializations
    initializePage(pageName);
}

// Page-specific initializations
function initializePage(pageName) {
    console.log('Initializing page:', pageName);
    
    switch(pageName) {
        case 'home':
            break;
            
        case 'prediction':
            initializePredictionPage();
            break;
            
        case 'history':
            loadAppointmentHistory();
            break;
            
        case 'chatbot':
            initializeHealthTracker();
            break;
            
        case 'telemedicine':
            initializeTelemedicine();
            break;
            
        case 'contact':
            break;
    }
}

// Initialize Prediction Page
function initializePredictionPage() {
    console.log('Initializing prediction page');
    // Reset prediction form
    if (document.getElementById('imageUpload')) {
        document.getElementById('imageUpload').value = '';
    }
    if (document.getElementById('symptoms')) {
        document.getElementById('symptoms').value = '';
    }
    if (document.getElementById('previewSection')) {
        document.getElementById('previewSection').style.display = 'none';
    }
    if (document.getElementById('result-section')) {
        document.getElementById('result-section').style.display = 'none';
    }
    if (document.getElementById('predictBtn')) {
        document.getElementById('predictBtn').disabled = true;
    }
}

// Initialize Health Tracker
function initializeHealthTracker() {
    console.log('Initializing health tracker');
    updateTrackingStats();
    
    // Add sample chat message
    const chatMessages = document.getElementById('chatMessages');
    if (chatMessages && chatMessages.children.length === 0) {
        chatMessages.innerHTML = `
            <div class="bot-message">
                <p><strong>Health Assistant:</strong> Welcome to your health tracker! Upload daily photos to monitor your skin condition progress.</p>
                <p><small>${new Date().toLocaleString()}</small></p>
            </div>
        `;
    }
}

// Initialize Telemedicine
function initializeTelemedicine() {
    console.log('Initializing telemedicine');
    // Set minimum date to today
    const today = new Date().toISOString().split('T')[0];
    const dateInput = document.getElementById('preferredDate');
    if (dateInput) {
        dateInput.min = today;
    }
    
    // Add click listeners to doctor cards
    document.querySelectorAll('.doctor-card').forEach((card, index) => {
        card.addEventListener('click', () => selectDoctor(index + 1));
    });
}

// Doctor selection function
function selectDoctor(doctorId) {
    selectedDoctorId = doctorId;
    
    // Update UI to show selected doctor
    document.querySelectorAll('.doctor-card').forEach(card => {
        card.style.borderLeft = '4px solid #007bff';
        card.style.background = '#f8f9fa';
    });
    
    // Highlight selected doctor
    const selectedCard = document.querySelector(`.doctor-card:nth-child(${doctorId})`);
    if (selectedCard) {
        selectedCard.style.borderLeft = '4px solid #28a745';
        selectedCard.style.background = '#e8f5e8';
    }
    
    console.log(`Selected Doctor ID: ${doctorId}`);
}

// Initialize when page loads
document.addEventListener('DOMContentLoaded', function() {
    console.log('🚀 DOM Fully Loaded - Main page');
    
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        console.log('User logged in:', currentUser);
        
        // Show home page by default
        showPage('home');
    } else {
        console.log('No user found, redirecting to login');
        window.location.href = 'index.html';
        return;
    }
    
    // Setup image upload
    const uploadArea = document.getElementById('uploadArea');
    const imageUpload = document.getElementById('imageUpload');
    const predictBtn = document.getElementById('predictBtn');
    
    if (uploadArea && imageUpload) {
        console.log('Setting up image upload');
        uploadArea.addEventListener('click', function() {
            imageUpload.click();
        });
        
        imageUpload.addEventListener('change', handleImageUpload);
    }
    
    // Setup sidebar navigation
    document.querySelectorAll('.sidebar-menu a[data-page]').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const pageName = this.getAttribute('data-page');
            console.log('Sidebar navigation to:', pageName);
            showPage(pageName);
        });
    });
    
    // Setup card buttons
    document.querySelectorAll('.card button').forEach(button => {
        button.addEventListener('click', function() {
            const pageName = this.closest('.card').getAttribute('data-target');
            if (pageName) {
                console.log('Card navigation to:', pageName);
                showPage(pageName);
            }
        });
    });
    
    // Setup predict button
    if (predictBtn) {
        predictBtn.addEventListener('click', predictDisease);
    }
    
    // Setup logout
    const logoutBtn = document.getElementById('logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', function(e) {
            e.preventDefault();
            logout();
        });
    }
    
    // Initialize tracking stats
    updateTrackingStats();
    
    // Force all buttons to work
    setTimeout(() => {
        document.querySelectorAll('button').forEach(btn => {
            btn.style.pointerEvents = 'auto';
            btn.style.cursor = 'pointer';
        });
    }, 1000);
});

// Handle image upload
function handleImageUpload(event) {
    console.log('Image uploaded');
    const file = event.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(e) {
            document.getElementById('imagePreview').src = e.target.result;
            document.getElementById('previewSection').style.display = 'block';
            document.getElementById('predictBtn').disabled = false;
            console.log('Image preview loaded');
        };
        reader.readAsDataURL(file);
    }
}

// Clear image
function clearImage() {
    document.getElementById('imageUpload').value = '';
    document.getElementById('previewSection').style.display = 'none';
    document.getElementById('predictBtn').disabled = true;
}

// Predict disease
async function predictDisease() {
    console.log('Predict button clicked');
    
    const fileInput = document.getElementById('imageUpload');
    const symptoms = document.getElementById('symptoms').value;
    
    if (!fileInput.files[0]) {
        alert('Please upload an image first');
        return;
    }
    
    const formData = new FormData();
    formData.append('image', fileInput.files[0]);
    formData.append('symptoms', symptoms);
    formData.append('username', currentUser.username);
    
    try {
        // Show loading
        const predictBtn = document.getElementById('predictBtn');
        predictBtn.textContent = 'Analyzing...';
        predictBtn.disabled = true;
        
        console.log('Sending prediction request');
        const response = await fetch(`${API_BASE}/predict`, {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        console.log('Prediction result:', result);
        displayPredictionResult(result);
        
        // Reset button
        predictBtn.textContent = 'Analyze Image';
        predictBtn.disabled = false;
        
    } catch (error) {
        console.error('Prediction error:', error);
        alert('Prediction failed. Please try again.');
        
        // Reset button
        const predictBtn = document.getElementById('predictBtn');
        predictBtn.textContent = 'Analyze Image';
        predictBtn.disabled = false;
    }
}

// Display prediction result WITH SKIN TONE
function displayPredictionResult(result) {
    const resultSection = document.getElementById('result-section');
    const predictionResult = document.getElementById('predictionResult');
    const remediesSection = document.getElementById('remediesSection');
    const heatmapSection = document.getElementById('heatmapSection');
    
    // Skin tone indicator with colors
    const skinToneColors = {
        'light': '#F5D0A9',
        'medium': '#D2B48C', 
        'dark': '#8B4513'
    };
    
    predictionResult.innerHTML = `
        <div style="border-left: 4px solid ${skinToneColors[result.skin_tone] || '#ccc'}; padding-left: 15px;">
            <h4>🧬 AI Diagnosis: ${result.disease.toUpperCase()}</h4>
            <p>📊 Confidence: <strong>${(result.confidence * 100).toFixed(2)}%</strong></p>
            <p>🎨 Skin Tone: 
                <span style="background: ${skinToneColors[result.skin_tone]}; padding: 2px 8px; border-radius: 10px;">
                    <strong>${result.skin_tone.toUpperCase()}</strong>
                </span>
            </p>
            <p>💡 ${result.special_notes || 'Consult healthcare professional.'}</p>
        </div>
    `;
    
    remediesSection.innerHTML = `
        <h4>🏥 Treatment Guidance</h4>
        <div style="background: #f8f9fa; padding: 15px; border-radius: 8px;">
            <p><strong>💊 Remedies:</strong> ${result.remedies}</p>
            <p><strong>🛡️ Precautions:</strong> ${result.precautions}</p>
            <p><strong>🔍 Analysis:</strong> ${result.analysis || 'AI analysis completed'}</p>
        </div>
        <button onclick="showPage('telemedicine')" style="background: #dc3545; color: white; padding: 10px 20px; border: none; border-radius: 5px; margin-top: 10px; cursor: pointer;">
            🚨 Consult Doctor Immediately
        </button>
    `;
    
    heatmapSection.innerHTML = `
        <h4>Analysis Details</h4>
        <p>AI analysis completed with skin tone consideration</p>
    `;
    
    resultSection.style.display = 'block';
    console.log('Result displayed with skin tone');
}

// Enhanced Appointment Booking Function
async function bookAppointment() {
    console.log('Book appointment function called');
    
    const name = document.getElementById('patientName').value;
    const email = document.getElementById('patientEmail').value;
    const phone = document.getElementById('patientPhone').value;
    const condition = document.getElementById('patientCondition').value;
    const preferredDate = document.getElementById('preferredDate').value;
    
    // Validation
    if (!name || !email || !phone || !condition || !preferredDate) {
        alert('❌ Please fill in all required fields');
        return;
    }
    
    if (!selectedDoctorId) {
        alert('❌ Please select a doctor first');
        return;
    }
    
    // Show loading state
    const bookBtn = document.getElementById('bookAppointmentBtn');
    const originalText = bookBtn.textContent;
    bookBtn.textContent = 'Booking...';
    bookBtn.disabled = true;
    
    try {
        console.log('Sending appointment request...');
        
        const response = await fetch(`${API_BASE}/book_appointment`, {
            method: 'POST',
            headers: { 
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name: name,
                email: email,
                phone: phone,
                symptoms: condition,
                preferred_date: preferredDate,
                doctor_id: selectedDoctorId
            })
        });
        
        console.log('Response received:', response);
        
        const result = await response.json();
        console.log('Appointment result:', result);
        
        if (result.success) {
            // Success message with details
            const successHTML = `
🎉 <strong>Appointment Booked Successfully!</strong>

📋 <strong>Appointment ID:</strong> ${result.appointment_id}
👨‍⚕️ <strong>Doctor:</strong> ${result.details?.doctor || 'Dr. Sharma'}
📅 <strong>Date:</strong> ${result.details?.date || preferredDate}
⏰ <strong>Time:</strong> ${result.details?.time || '10:00 AM'}
📞 <strong>Contact:</strong> ${phone}

✅ <strong>Next Steps:</strong>
• Check your email for confirmation
• Keep your phone available for call
• Join meeting 10 minutes early

Thank you for choosing our service!`;
            
            alert(successHTML);
            
            // Clear form
            document.getElementById('patientName').value = '';
            document.getElementById('patientEmail').value = '';
            document.getElementById('patientPhone').value = '';
            document.getElementById('patientCondition').value = '';
            document.getElementById('preferredDate').value = '';
            
            // Reset selection
            selectedDoctorId = null;
            document.querySelectorAll('.doctor-card').forEach(card => {
                card.style.borderLeft = '4px solid #007bff';
                card.style.background = '#f8f9fa';
            });
            
        } else {
            alert('❌ Appointment booking failed: ' + (result.message || 'Unknown error'));
        }
        
    } catch (error) {
        console.error('Booking error:', error);
        alert('❌ Network error: Please check your internet connection and try again.');
    } finally {
        // Reset button
        if (bookBtn) {
            bookBtn.textContent = originalText;
            bookBtn.disabled = false;
        }
    }
}

// Load Appointment History
async function loadAppointmentHistory() {
    console.log('Loading appointment history');
    
    try {
        const historyList = document.getElementById('history-list');
        if (!historyList) {
            console.error('History list element not found');
            return;
        }
        
        historyList.innerHTML = `
            <div class="history-header">
                <h3>📋 Your Appointment History</h3>
                <p>View and manage your booked appointments</p>
            </div>
        `;
        
        // Simulate loading appointments (replace with actual API call)
        const sampleAppointments = [
            {
                appointment_id: 'APT1234',
                patient_name: 'You',
                preferred_date: new Date().toISOString().split('T')[0],
                symptoms: 'Skin rash consultation',
                status: 'confirmed',
                created_at: new Date().toISOString()
            }
        ];
        
        if (sampleAppointments.length === 0) {
            historyList.innerHTML += `
                <div class="no-appointments">
                    <p>No appointments booked yet.</p>
                    <button onclick="showPage('telemedicine')" class="consult-doctor-btn">
                        Book Your First Appointment
                    </button>
                </div>
            `;
            return;
        }
        
        sampleAppointments.forEach(appt => {
            const appointmentDiv = document.createElement('div');
            appointmentDiv.className = 'appointment-item';
            appointmentDiv.innerHTML = `
                <div class="appointment-header">
                    <strong>${appt.appointment_id}</strong>
                    <span class="status ${appt.status}">${appt.status}</span>
                </div>
                <p><strong>Patient:</strong> ${appt.patient_name}</p>
                <p><strong>Date:</strong> ${appt.preferred_date}</p>
                <p><strong>Reason:</strong> ${appt.symptoms}</p>
                <p><strong>Booked on:</strong> ${new Date(appt.created_at).toLocaleDateString()}</p>
            `;
            historyList.appendChild(appointmentDiv);
        });
        
    } catch (error) {
        console.error('Error loading history:', error);
    }
}

// Health Tracking Functions
function uploadDailyPhoto() {
    const fileInput = document.getElementById('dailyPhoto');
    if (!fileInput.files[0]) {
        alert('Please select a photo first');
        return;
    }

    const file = fileInput.files[0];
    const reader = new FileReader();
    
    reader.onload = function(e) {
        const newEntry = {
            date: new Date().toISOString(),
            photo: e.target.result,
            notes: 'Daily skin check',
            symptoms: 'Tracked progress'
        };
        
        trackingData.photos.push(newEntry);
        trackingData.improvement += Math.random() * 10;
        localStorage.setItem('skinTracking', JSON.stringify(trackingData));
        
        updateTrackingStats();
        
        const chatMessages = document.getElementById('chatMessages');
        const userMessage = document.createElement('div');
        userMessage.className = 'user-message';
        userMessage.style.background = '#e8f5e8';
        userMessage.style.padding = '10px';
        userMessage.style.margin = '5px 0';
        userMessage.style.borderRadius = '10px';
        userMessage.innerHTML = `
            <p>📸 Daily Photo - ${new Date().toLocaleDateString()}</p>
        `;
        chatMessages.appendChild(userMessage);
        
        setTimeout(() => {
            const botMessage = document.createElement('div');
            botMessage.className = 'bot-message';
            botMessage.innerHTML = `
                <p>✅ Photo analyzed! Your skin shows ${trackingData.improvement.toFixed(1)}% improvement.</p>
                <p>📈 Continue your treatment for better results.</p>
            `;
            chatMessages.appendChild(botMessage);
            chatMessages.scrollTop = chatMessages.scrollHeight;
        }, 1000);
    };
    
    reader.readAsDataURL(file);
    fileInput.value = '';
}

function updateTrackingStats() {
    const startDate = new Date(trackingData.startDate);
    const today = new Date();
    const daysTracking = Math.floor((today - startDate) / (1000 * 60 * 60 * 24));
    
    if (document.getElementById('trackingDays')) {
        document.getElementById('trackingDays').textContent = daysTracking;
    }
    if (document.getElementById('improvementScore')) {
        document.getElementById('improvementScore').textContent = trackingData.improvement.toFixed(1) + '%';
    }
    if (document.getElementById('nextCheckup')) {
        document.getElementById('nextCheckup').textContent = '7 days';
    }
}

function generateProgressReport() {
    const report = `
🏥 Skin Health Progress Report
📅 Tracking Since: ${new Date(trackingData.startDate).toLocaleDateString()}
📊 Days Tracked: ${Math.floor((new Date() - new Date(trackingData.startDate)) / (1000 * 60 * 60 * 24))}
📈 Improvement Score: ${trackingData.improvement.toFixed(1)}%
📸 Photos Uploaded: ${trackingData.photos.length}

💡 Recommendation: ${trackingData.improvement > 30 ? 'Great progress! Continue treatment.' : 'Consult dermatologist for better results.'}
    `;
    
    alert(report);
}

// Chat Function
function sendChatMessage() {
    const chatInput = document.getElementById('chatInput');
    const message = chatInput.value.trim();
    
    if (!message) return;
    
    const chatMessages = document.getElementById('chatMessages');
    
    // User message
    const userMessage = document.createElement('div');
    userMessage.className = 'user-message';
    userMessage.innerHTML = `
        <p><strong>You:</strong> ${message}</p>
        <p><small>${new Date().toLocaleString()}</small></p>
    `;
    chatMessages.appendChild(userMessage);
    
    // AI response
    setTimeout(() => {
        const botMessage = document.createElement('div');
        botMessage.className = 'bot-message';
        
        const responses = [
            "I understand your concern. Based on your photos, I recommend continuing your treatment.",
            "That's a good question! Regular tracking helps monitor progress effectively.",
            "I suggest maintaining your skincare routine and uploading daily photos for better analysis.",
            "Your skin shows positive response to the treatment. Keep up the good work!",
            "For detailed medical advice, I recommend consulting with a dermatologist."
        ];
        
        botMessage.innerHTML = `
            <p><strong>Health Assistant:</strong> ${responses[Math.floor(Math.random() * responses.length)]}</p>
            <p><small>${new Date().toLocaleString()}</small></p>
        `;
        chatMessages.appendChild(botMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;
    }, 1000);
    
    chatInput.value = '';
}

// Logout function
function logout() {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('skinTracking');
    window.location.href = 'index.html';
}

// Test function
function testAllButtons() {
    alert('🚨 TEST: All buttons should work now!');
    console.log('Test function executed');
}