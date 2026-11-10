import { ClientModel } from './models/Client.js';
import { ClientView } from './views/ClientView.js';
import { ClientController } from './controllers/ClientController.js';

document.addEventListener('DOMContentLoaded', () => {
    const model = new ClientModel();
    const view = new ClientView();
    new ClientController(model, view);

    console.log('✅ Aplicación MVC iniciada correctamente');
});
