// Booking Form Handler
document.addEventListener('DOMContentLoaded', function() {
    const bookingForm = document.getElementById('bookingForm');
    
    if (bookingForm) {
        // Set minimum date to today
        const dateInput = document.getElementById('appointmentDate');
        const today = new Date().toISOString().split('T')[0];
        dateInput.min = today;

        // Form submission
        bookingForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const name = document.getElementById('customerName').value.trim();
            const email = document.getElementById('customerEmail').value.trim();
            const phone = document.getElementById('customerPhone').value.trim();
            const service = document.getElementById('service').value;
            const date = document.getElementById('appointmentDate').value;
            const time = document.getElementById('appointmentTime').value;
            const specialRequest = document.getElementById('specialRequest').value.trim();

            // Validation
            if (!validateBooking(name, email, phone, service, date, time)) {
                return;
            }

            // Create booking object
            const booking = {
                id: Date.now(),
                name: name,
                email: email,
                phone: phone,
                service: service,
                date: formatDate(date),
                time: time,
                specialRequest: specialRequest,
                status: 'pending',
                bookingDate: new Date().toLocaleString()
            };

            // Save to localStorage
            let bookings = JSON.parse(localStorage.getItem('bookings')) || [];
            bookings.push(booking);
            localStorage.setItem('bookings', JSON.stringify(bookings));

            // Show success message
            showSuccessMessage();
            
            // Reset form
            bookingForm.reset();
            dateInput.min = today;
        });
    }
});

function validateBooking(name, email, phone, service, date, time) {
    let isValid = true;

    // Reset error messages
    document.getElementById('nameError').textContent = '';
    document.getElementById('emailError').textContent = '';
    document.getElementById('phoneError').textContent = '';

    // Name validation
    if (name.length < 3) {
        document.getElementById('nameError').textContent = 'Name must be at least 3 characters long';
        isValid = false;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        document.getElementById('emailError').textContent = 'Please enter a valid email address';
        isValid = false;
    }

    // Phone validation
    const phoneRegex = /^\d{10,}$/;
    if (!phoneRegex.test(phone.replace(/\D/g, ''))) {
        document.getElementById('phoneError').textContent = 'Please enter a valid phone number (at least 10 digits)';
        isValid = false;
    }

    // Service validation
    if (!service) {
        alert('Please select a service');
        isValid = false;
    }

    // Date validation
    if (!date) {
        alert('Please select a date');
        isValid = false;
    }

    // Time validation
    if (!time) {
        alert('Please select a time slot');
        isValid = false;
    }

    // Check for past bookings
    if (isValid) {
        const selectedDate = new Date(date);
        const today = new Date();
        if (selectedDate < today) {
            alert('Please select a future date');
            isValid = false;
        }
    }

    return isValid;
}

function formatDate(dateString) {
    const options = { year: 'numeric', month: 'long', day: 'numeric' };
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', options);
}

function showSuccessMessage() {
    const form = document.getElementById('bookingForm');
    const successMsg = document.getElementById('successMessage');
    const errorMsg = document.getElementById('errorMessage');

    if (successMsg) {
        successMsg.classList.remove('d-none');
        form.classList.add('d-none');
        
        // Hide success message after 5 seconds
        setTimeout(function() {
            successMsg.classList.add('d-none');
            form.classList.remove('d-none');
        }, 5000);
    }
}

function showErrorMessage(message) {
    const errorMsg = document.getElementById('errorMessage');
    const errorText = document.getElementById('errorText');
    
    if (errorMsg && errorText) {
        errorText.textContent = message;
        errorMsg.classList.remove('d-none');
        
        setTimeout(function() {
            errorMsg.classList.add('d-none');
        }, 5000);
    }
}

// Export bookings as JSON
function exportBookings() {
    const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    const dataStr = JSON.stringify(bookings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
    
    const exportFileDefaultName = 'barber_shop_bookings.json';
    
    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();
}

// Print bookings
function printBookings() {
    const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    let printContent = '<h2>Barber Shop Bookings Report</h2>';
    printContent += '<p>Generated on: ' + new Date().toLocaleString() + '</p>';
    printContent += '<table border="1" cellpadding="10" cellspacing="0" style="width:100%;">';
    printContent += '<tr><th>Name</th><th>Email</th><th>Phone</th><th>Service</th><th>Date</th><th>Time</th><th>Status</th></tr>';
    
    bookings.forEach(booking => {
        printContent += '<tr>';
        printContent += '<td>' + booking.name + '</td>';
        printContent += '<td>' + booking.email + '</td>';
        printContent += '<td>' + booking.phone + '</td>';
        printContent += '<td>' + booking.service + '</td>';
        printContent += '<td>' + booking.date + '</td>';
        printContent += '<td>' + booking.time + '</td>';
        printContent += '<td>' + booking.status + '</td>';
        printContent += '</tr>';
    });
    
    printContent += '</table>';
    
    const newWindow = window.open('', '_blank');
    newWindow.document.write(printContent);
    newWindow.document.close();
    newWindow.print();
}

// Get booking summary
function getBookingSummary() {
    const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    return {
        total: bookings.length,
        pending: bookings.filter(b => b.status === 'pending').length,
        approved: bookings.filter(b => b.status === 'approved').length,
        rejected: bookings.filter(b => b.status === 'rejected').length
    };
}

// Search bookings
function searchBookings(query) {
    const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    query = query.toLowerCase();
    
    return bookings.filter(booking => 
        booking.name.toLowerCase().includes(query) ||
        booking.email.toLowerCase().includes(query) ||
        booking.phone.includes(query) ||
        booking.service.toLowerCase().includes(query)
    );
}

// Sort bookings
function sortBookings(sortBy) {
    const bookings = JSON.parse(localStorage.getItem('bookings')) || [];
    
    if (sortBy === 'date') {
        bookings.sort((a, b) => new Date(a.date) - new Date(b.date));
    } else if (sortBy === 'name') {
        bookings.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === 'status') {
        bookings.sort((a, b) => a.status.localeCompare(b.status));
    }
    
    return bookings;
}
