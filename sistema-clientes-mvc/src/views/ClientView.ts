import { Client } from '../models/Client.js';

export class ClientView {
    private form: HTMLFormElement;
    private nameInput: HTMLInputElement;
    private emailInput: HTMLInputElement;
    private clientsList: HTMLDivElement;
    private messageDiv: HTMLDivElement;

    constructor() {
        this.form = document.getElementById('clientForm') as HTMLFormElement;
        this.nameInput = document.getElementById('clientName') as HTMLInputElement;
        this.emailInput = document.getElementById('clientEmail') as HTMLInputElement;
        this.clientsList = document.getElementById('clientsList') as HTMLDivElement;
        this.messageDiv = document.getElementById('message') as HTMLDivElement;
    }

    public getFormData(): { name: string; email: string } {
        return {
            name: this.nameInput.value.trim(),
            email: this.emailInput.value.trim()
        };
    }

    public clearForm(): void {
        this.form.reset();
    }

    public showMessage(message: string, type: 'success' | 'error'): void {
        this.messageDiv.textContent = message;
        this.messageDiv.className = `message ${type}`;
        setTimeout(() => {
            this.messageDiv.textContent = '';
            this.messageDiv.className = 'message';
        }, 3000);
    }

    public renderClients(clients: Client[]): void {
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

    public bindAddClient(handler: (name: string, email: string) => void): void {
        this.form.addEventListener('submit', (event) => {
            event.preventDefault();
            const { name, email } = this.getFormData();
            handler(name, email);
        });
    }
}
