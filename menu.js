// Gestion du menu dynamique
document.addEventListener('DOMContentLoaded', function() {
    const categoryButtons = document.querySelectorAll('.category-btn');
    const menuSections = document.querySelectorAll('.menu-section');
    
    // Chargement du menu depuis l'API
    loadMenuItems();
    
    // Gestion des filtres de catégories
    categoryButtons.forEach(button => {
        button.addEventListener('click', function() {
            const category = this.dataset.category;
            
            // Mise à jour des boutons actifs
            categoryButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Filtrage des éléments
            filterMenuItems(category);
        });
    });
    
    async function loadMenuItems() {
        try {
            const response = await fetch('/api/menu');
            const menuItems = await response.json();
            
            if (response.ok) {
                displayMenuItems(menuItems);
            } else {
                console.error('Erreur lors du chargement du menu:', menuItems.error);
            }
        } catch (error) {
            console.error('Erreur:', error);
        }
    }
    
    function displayMenuItems(items) {
        // Grouper les éléments par catégorie
        const itemsByCategory = {
            entrees: items.filter(item => item.category === 'entrees'),
            plats: items.filter(item => item.category === 'plats'),
            desserts: items.filter(item => item.category === 'desserts')
        };
        
        // Afficher chaque catégorie
        Object.keys(itemsByCategory).forEach(category => {
            const container = document.getElementById(`${category}-items`);
            if (container) {
                container.innerHTML = '';
                
                itemsByCategory[category].forEach(item => {
                    const menuDish = createMenuDishElement(item);
                    container.appendChild(menuDish);
                });
            }
        });
    }
    
    function createMenuDishElement(item) {
        const menuDish = document.createElement('div');
        menuDish.className = 'menu-dish';
        menuDish.dataset.category = item.category;
        
        menuDish.innerHTML = `
            <div class="dish-image">
                <img src="${item.image_url || 'assets/images/dish-1.jpg'}" alt="${item.name}">
            </div>
            <div class="dish-info">
                <h3>${item.name}</h3>
                <p>${item.description || 'Délicieux plat préparé avec soin'}</p>
                <span class="dish-price">${item.price}€</span>
            </div>
        `;
        
        return menuDish;
    }
    
    function filterMenuItems(category) {
        const allDishes = document.querySelectorAll('.menu-dish');
        
        allDishes.forEach(dish => {
            if (category === 'all' || dish.dataset.category === category) {
                dish.style.display = 'flex';
            } else {
                dish.style.display = 'none';
            }
        });
        
        // Afficher/masquer les sections
        menuSections.forEach(section => {
            const sectionCategory = section.id;
            if (category === 'all' || sectionCategory === category) {
                section.style.display = 'block';
            } else {
                section.style.display = 'none';
            }
        });
    }
});

