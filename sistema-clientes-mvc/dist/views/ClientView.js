export class ClientView {
    constructor() {
        this.form = document.getElementById('clientForm');
        this.nameInput = document.getElementById('clientName');
        this.emailInput = document.getElementById('clientEmail');
        this.clientsList = document.getElementById('clientsList');
        this.messageDiv = document.getElementById('message');
    }
    getFormData() {
        return {
            name: this.nameInput.value.trim(),
            email: this.emailInput.value.trim()
        };
    }
    clearForm() {
        this.form.reset();
    }
    showMessage(message, type) {
        this.messageDiv.textContent = message;
        this.messageDiv.className = `message ${type}`;
        setTimeout(() => {
            this.messageDiv.textContent = '';
            this.messageDiv.className = 'message';
        }, 3000);
    }
    renderClients(clients) {
        if (clients.length === 0) {
            this.clientsList.innerHTML = '<p class="empty">No hay clientes registrados</p>';
            return;
        }
        this.clientsList.innerHTML = clients
            .map(client => `
                <div class="client-card">
                    <div class="client-info">
                        <strong>#${client.id} - ${client.name}</strong>
                        <span>${client.email}</span>
                    </div>
                </div>
            `)
            .join('');
    }
    bindAddClient(handler) {
        this.form.addEventListener('submit', (event) => {
            event.preventDefault();
            const { name, email } = this.getFormData();
            handler(name, email);
        });
    }
}
