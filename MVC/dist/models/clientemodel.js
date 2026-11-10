"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClientModel = void 0;
class ClientModel {
    constructor() {
        this.clients = [];
        this.currentId = 1;
    }
    //Regalas de negocios: Ingresar Clientes    
    addClient(name, email) {
        const newClient = {
            id: this.currentId++,
            name,
            email
        };
        this.clients.push(newClient);
        return newClient;
    }
    //segunda regla: Obtener la lista completa de clientes
    getAllClients() {
        return this.clients;
    }
    //Teercera regla: Buscar cliente por ID
    getClientById(id) {
        return this.clients.find((client) => client.id === id);
    }
}
exports.ClientModel = ClientModel;
