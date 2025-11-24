document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contactForm');
    const contactsList = document.getElementById('contactsList');
    const API_URL = 'http://localhost:3000/contacts';

    // Charger les contacts au chargement de la page
    fetchContacts();

    // Gérer la soumission du formulaire
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('name').value,
            email: document.getElementById('email').value
        };

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(formData)
            });

            if (response.ok) {
                // Réinitialiser le formulaire
                contactForm.reset();
                // Recharger la liste des contacts
                fetchContacts();
            } else {
                console.error('Erreur lors de l\'ajout du contact');
            }
        } catch (error) {
            console.error('Erreur:', error);
        }
    });

    // Fonction pour récupérer la liste des contacts
    async function fetchContacts() {
        try {
            const response = await fetch(API_URL);
            const contacts = await response.json();
            displayContacts(contacts);
        } catch (error) {
            console.error('Erreur lors de la récupération des contacts:', error);
        }
    }

    // Fonction pour afficher les contacts
    function displayContacts(contacts) {
        contactsList.innerHTML = '';
        
        if (contacts.length === 0) {
            contactsList.innerHTML = '<p>Aucun contact enregistré pour le moment.</p>';
            return;
        }

        contacts.forEach(contact => {
            const contactElement = document.createElement('div');
            contactElement.className = 'contact-item';
            contactElement.innerHTML = `
                <div class="contact-info">
                    <strong>${contact.name}</strong>
                    <div>${contact.email}</div>
                </div>
                <div class="contact-actions">
                    <button class="delete-btn" data-id="${contact.id}">Supprimer</button>
                </div>
            `;
            contactsList.appendChild(contactElement);
        });

        // Ajouter les écouteurs d'événements pour les boutons de suppression
        document.querySelectorAll('.delete-btn').forEach(button => {
            button.addEventListener('click', async (e) => {
                const id = e.target.getAttribute('data-id');
                try {
                    const response = await fetch(`${API_URL}/${id}`, {
                        method: 'DELETE'
                    });
                    
                    if (response.ok) {
                        fetchContacts();
                    }
                } catch (error) {
                    console.error('Erreur lors de la suppression du contact:', error);
                }
            });
        });
    }
});
