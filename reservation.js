// Gestion du formulaire de réservation
document.addEventListener('DOMContentLoaded', function() {
    const reservationForm = document.getElementById('reservation-form');
    
    // Configuration de la date minimum (aujourd'hui)
    const dateInput = document.getElementById('date');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;
    
    // Soumission du formulaire
    reservationForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(reservationForm);
        const reservationData = {
            name: formData.get('name'),
            email: formData.get('email'),
            phone: formData.get('phone'),
            date: formData.get('date'),
            time: formData.get('time'),
            guests: formData.get('guests'),
            message: formData.get('message') || ''
        };
        
        try {
            const response = await fetch('/api/reservations', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(reservationData)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                // Succès
                alert('Votre réservation a été envoyée avec succès ! Nous vous confirmerons dans les plus brefs délais.');
                reservationForm.reset();
            } else {
                // Erreur
                alert('Erreur lors de l\'envoi de la réservation: ' + result.error);
            }
        } catch (error) {
            console.error('Erreur:', error);
            alert('Une erreur s\'est produite. Veuillez réessayer plus tard.');
        }
    });
    
    // Validation en temps réel
    const requiredFields = reservationForm.querySelectorAll('[required]');
    requiredFields.forEach(field => {
        field.addEventListener('blur', function() {
            if (!this.value.trim()) {
                this.style.borderColor = '#e74c3c';
            } else {
                this.style.borderColor = '#8B9A5B';
            }
        });
        
        field.addEventListener('input', function() {
            if (this.value.trim()) {
                this.style.borderColor = '#8B9A5B';
            }
        });
    });
    
    // Validation de l'email
    const emailInput = document.getElementById('email');
    emailInput.addEventListener('blur', function() {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(this.value)) {
            this.style.borderColor = '#e74c3c';
        } else {
            this.style.borderColor = '#8B9A5B';
        }
    });
    
    // Validation du téléphone
    const phoneInput = document.getElementById('phone');
    phoneInput.addEventListener('input', function() {
        // Permettre seulement les chiffres, espaces, tirets et parenthèses
        this.value = this.value.replace(/[^0-9\s\-\(\)\+]/g, '');
    });
});

