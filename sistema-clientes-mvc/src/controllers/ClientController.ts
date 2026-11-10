import { ClientModel } from '../models/Client.js';
import { ClientView } from '../views/ClientView.js';

export class ClientController {
    constructor(
        private model: ClientModel,
        private view: ClientView
    ) {
        this.init();
    }

    private init(): void {
        this.view.bindAddClient(this.handleAddClient.bind(this));
        this.view.renderClients(this.model.getAllClients());
    }

    private handleAddClient(name: string, email: string): void {
        if (!name || !email) {
            this.view.showMessage('Por favor completa todos los campos', 'error');
            return;
        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            this.view.showMessage('El email no es válido', 'error');
            return;
        }

        this.model.addClient(name, email);
        this.view.renderClients(this.model.getAllClients());
        this.view.clearForm();
        this.view.showMessage('✅ Cliente agregado correctamente', 'success');
    }
}
