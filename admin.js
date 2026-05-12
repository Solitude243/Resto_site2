// JavaScript pour l'administration
document.addEventListener('DOMContentLoaded', function() {
    const loginSection = document.getElementById('login-section');
    const adminDashboard = document.getElementById('admin-dashboard');
    const loginForm = document.getElementById('login-form');
    const logoutBtn = document.getElementById('logout-btn');
    
    // Navigation admin
    const adminLinks = document.querySelectorAll('.admin-link');
    const adminSections = document.querySelectorAll('.admin-section');
    
    // Vérifier l'authentification au chargement
    checkAuth();
    
    // Gestion de la connexion
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(loginForm);
        const loginData = {
            username: formData.get('username'),
            password: formData.get('password')
        };
        
        try {
            const response = await fetch('/api/admin/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(loginData)
            });
            
            const result = await response.json();
            
            if (response.ok) {
                loginSection.style.display = 'none';
                adminDashboard.style.display = 'block';
                document.getElementById('admin-username').textContent = result.admin.username;
                loadDashboard();
            } else {
                alert('Erreur de connexion: ' + result.error);
            }
        } catch (error) {
            console.error('Erreur:', error);
            alert('Une erreur s\'est produite lors de la connexion.');
        }
    });
    
    // Gestion de la déconnexion
    logoutBtn.addEventListener('click', async function() {
        try {
            await fetch('/api/admin/logout', {
                method: 'POST'
            });
            
            loginSection.style.display = 'block';
            adminDashboard.style.display = 'none';
            loginForm.reset();
        } catch (error) {
            console.error('Erreur lors de la déconnexion:', error);
        }
    });
    
    // Navigation entre les sections
    adminLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetSection = this.dataset.section;
            
            // Mise à jour des liens actifs
            adminLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Affichage de la section
            adminSections.forEach(section => {
                section.classList.remove('active');
            });
            
            const target = document.getElementById(targetSection + '-section');
            if (target) {
                target.classList.add('active');
                
                // Charger les données spécifiques à la section
                switch(targetSection) {
                    case 'dashboard':
                        loadDashboard();
                        break;
                    case 'reservations':
                        loadReservations();
                        break;
                    case 'menu-management':
                        loadMenuManagement();
                        break;
                }
            }
        });
    });
    
    // Vérification de l'authentification
    async function checkAuth() {
        try {
            const response = await fetch('/api/admin/check-auth');
            const result = await response.json();
            
            if (result.authenticated) {
                loginSection.style.display = 'none';
                adminDashboard.style.display = 'block';
                document.getElementById('admin-username').textContent = result.admin.username;
                loadDashboard();
            } else {
                loginSection.style.display = 'block';
                adminDashboard.style.display = 'none';
            }
        } catch (error) {
            console.error('Erreur lors de la vérification d\'authentification:', error);
            loginSection.style.display = 'block';
            adminDashboard.style.display = 'none';
        }
    }
    
    // Chargement du tableau de bord
    async function loadDashboard() {
        try {
            const response = await fetch('/api/admin/dashboard');
            const data = await response.json();
            
            if (response.ok) {
                // Mise à jour des statistiques
                document.getElementById('total-reservations').textContent = data.stats.total_reservations;
                document.getElementById('pending-reservations').textContent = data.stats.pending_reservations;
                document.getElementById('confirmed-reservations').textContent = data.stats.confirmed_reservations;
                document.getElementById('menu-items-count').textContent = data.stats.total_menu_items;
                
                // Affichage des réservations récentes
                const tbody = document.querySelector('#recent-reservations-table tbody');
                tbody.innerHTML = '';
                
                data.recent_reservations.forEach(reservation => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${reservation.name}</td>
                        <td>${new Date(reservation.date).toLocaleDateString('fr-FR')}</td>
                        <td>${reservation.time}</td>
                        <td>${reservation.guests}</td>
                        <td><span class="status-badge status-${reservation.status}">${reservation.status}</span></td>
                    `;
                    tbody.appendChild(row);
                });
            }
        } catch (error) {
            console.error('Erreur lors du chargement du tableau de bord:', error);
        }
    }
    
    // Chargement des réservations
    async function loadReservations() {
        try {
            const response = await fetch('/api/admin/reservations');
            const data = await response.json();
            
            if (response.ok) {
                const tbody = document.querySelector('#reservations-table tbody');
                tbody.innerHTML = '';
                
                data.reservations.forEach(reservation => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${reservation.id}</td>
                        <td>${reservation.name}</td>
                        <td>${reservation.email}</td>
                        <td>${reservation.phone}</td>
                        <td>${new Date(reservation.date).toLocaleDateString('fr-FR')}</td>
                        <td>${reservation.time}</td>
                        <td>${reservation.guests}</td>
                        <td><span class="status-badge status-${reservation.status}">${reservation.status}</span></td>
                        <td>
                            <select onchange="updateReservationStatus(${reservation.id}, this.value)">
                                <option value="pending" ${reservation.status === 'pending' ? 'selected' : ''}>En attente</option>
                                <option value="confirmed" ${reservation.status === 'confirmed' ? 'selected' : ''}>Confirmée</option>
                                <option value="cancelled" ${reservation.status === 'cancelled' ? 'selected' : ''}>Annulée</option>
                            </select>
                        </td>
                    `;
                    tbody.appendChild(row);
                });
            }
        } catch (error) {
            console.error('Erreur lors du chargement des réservations:', error);
        }
    }
    
    // Chargement de la gestion du menu
    async function loadMenuManagement() {
        try {
            const response = await fetch('/api/admin/menu');
            const menuItems = await response.json();
            
            if (response.ok) {
                const menuGrid = document.getElementById('admin-menu-grid');
                menuGrid.innerHTML = '';
                
                menuItems.forEach(item => {
                    const menuItemElement = createMenuItemElement(item);
                    menuGrid.appendChild(menuItemElement);
                });
            }
        } catch (error) {
            console.error('Erreur lors du chargement du menu:', error);
        }
    }
    
    // Création d'un élément de menu pour l'admin
    function createMenuItemElement(item) {
        const div = document.createElement('div');
        div.className = 'admin-menu-item';
        div.dataset.category = item.category;
        
        div.innerHTML = `
            <img src="${item.image_url || 'assets/images/dish-1.jpg'}" alt="${item.name}">
            <div class="admin-menu-item-content">
                <h3>${item.name}</h3>
                <p>${item.description || 'Aucune description'}</p>
                <div class="admin-menu-item-meta">
                    <span class="admin-menu-item-price">${item.price}€</span>
                    <span class="admin-menu-item-category">${item.category}</span>
                </div>
                <div class="admin-menu-item-actions">
                    <button class="btn-edit" onclick="editMenuItem(${item.id})">
                        <i class="fas fa-edit"></i> Modifier
                    </button>
                    <button class="btn-delete" onclick="deleteMenuItem(${item.id})">
                        <i class="fas fa-trash"></i> Supprimer
                    </button>
                </div>
            </div>
        `;
        
        return div;
    }
    
    // Gestion du modal d'ajout/modification de plat
    const modal = document.getElementById('menu-item-modal');
    const modalClose = document.querySelector('.modal-close');
    const addMenuItemBtn = document.getElementById('add-menu-item-btn');
    const menuItemForm = document.getElementById('menu-item-form');
    const cancelBtn = document.getElementById('cancel-btn');
    
    addMenuItemBtn.addEventListener('click', function() {
        document.getElementById('modal-title').textContent = 'Ajouter un plat';
        menuItemForm.reset();
        document.getElementById('item-id').value = '';
        modal.style.display = 'block';
    });
    
    modalClose.addEventListener('click', function() {
        modal.style.display = 'none';
    });
    
    cancelBtn.addEventListener('click', function() {
        modal.style.display = 'none';
    });
    
    window.addEventListener('click', function(e) {
        if (e.target === modal) {
            modal.style.display = 'none';
        }
    });
    
    // Soumission du formulaire de plat
    menuItemForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(menuItemForm);
        const itemId = document.getElementById('item-id').value;
        
        const itemData = {
            name: formData.get('name'),
            description: formData.get('description'),
            price: parseFloat(formData.get('price')),
            category: formData.get('category'),
            is_available: formData.get('available') === 'on'
        };
        
        try {
            let response;
            if (itemId) {
                // Modification
                response = await fetch(`/api/menu/${itemId}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(itemData)
                });
            } else {
                // Ajout
                response = await fetch('/api/menu', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(itemData)
                });
            }
            
            const result = await response.json();
            
            if (response.ok) {
                modal.style.display = 'none';
                loadMenuManagement();
                alert(itemId ? 'Plat modifié avec succès!' : 'Plat ajouté avec succès!');
            } else {
                alert('Erreur: ' + result.error);
            }
        } catch (error) {
            console.error('Erreur:', error);
            alert('Une erreur s\'est produite.');
        }
    });
    
    // Prévisualisation d'image
    const imageInput = document.getElementById('item-image');
    const imagePreview = document.getElementById('image-preview');
    
    imageInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
                imagePreview.innerHTML = `<img src="${e.target.result}" alt="Prévisualisation">`;
            };
            reader.readAsDataURL(file);
        } else {
            imagePreview.innerHTML = '';
        }
    });
    
    // Filtres de catégories
    const categoryFilters = document.querySelectorAll('.category-filter');
    categoryFilters.forEach(filter => {
        filter.addEventListener('click', function() {
            const category = this.dataset.category;
            
            categoryFilters.forEach(f => f.classList.remove('active'));
            this.classList.add('active');
            
            filterMenuItems(category);
        });
    });
    
    function filterMenuItems(category) {
        const menuItems = document.querySelectorAll('.admin-menu-item');
        menuItems.forEach(item => {
            if (category === 'all' || item.dataset.category === category) {
                item.style.display = 'block';
            } else {
                item.style.display = 'none';
            }
        });
    }
});

// Fonctions globales
async function updateReservationStatus(reservationId, status) {
    try {
        const response = await fetch(`/api/reservations/${reservationId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ status: status })
        });
        
        const result = await response.json();
        
        if (response.ok) {
            // Mise à jour de l'affichage
            const statusBadge = document.querySelector(`tr:has(select[onchange*="${reservationId}"]) .status-badge`);
            if (statusBadge) {
                statusBadge.className = `status-badge status-${status}`;
                statusBadge.textContent = status;
            }
        } else {
            alert('Erreur lors de la mise à jour: ' + result.error);
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Une erreur s\'est produite.');
    }
}

async function editMenuItem(itemId) {
    try {
        const response = await fetch(`/api/menu`);
        const menuItems = await response.json();
        const item = menuItems.find(i => i.id === itemId);
        
        if (item) {
            document.getElementById('modal-title').textContent = 'Modifier le plat';
            document.getElementById('item-id').value = item.id;
            document.getElementById('item-name').value = item.name;
            document.getElementById('item-description').value = item.description || '';
            document.getElementById('item-price').value = item.price;
            document.getElementById('item-category').value = item.category;
            document.getElementById('item-available').checked = item.is_available;
            
            document.getElementById('menu-item-modal').style.display = 'block';
        }
    } catch (error) {
        console.error('Erreur:', error);
        alert('Erreur lors du chargement du plat.');
    }
}

async function deleteMenuItem(itemId) {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce plat ?')) {
        try {
            const response = await fetch(`/api/menu/${itemId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (response.ok) {
                // Recharger la liste
                const loadMenuManagement = window.loadMenuManagement || function() {
                    window.location.reload();
                };
                loadMenuManagement();
                alert('Plat supprimé avec succès!');
            } else {
                alert('Erreur: ' + result.error);
            }
        } catch (error) {
            console.error('Erreur:', error);
            alert('Une erreur s\'est produite.');
        }
    }
}

