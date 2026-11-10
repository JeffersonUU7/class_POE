export class ClientController {
    constructor(model, view) {
        this.model = model;
        this.view = view;
        this.init();
    }
    init() {
        this.view.bindAddClient(this.handleAddClient.bind(this));
        this.view.renderClients(this.model.getAllClients());
    }
    handleAddClient(name, email) {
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
