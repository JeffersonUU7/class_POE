export class ClientModel {
    constructor() {
        this.clients = [];
        this.currentId = 1;
    }
    // Regla de negocio: Agregar Clientes
    addClient(name, email) {
        const newClient = {
            id: this.currentId++,
            name,
            email
        };
        this.clients.push(newClient);
        return newClient;
    }
    // Regla de negocio: Obtener todos los clientes
    getAllClients() {
        return this.clients;
    }
    // Regla de negocio: Buscar cliente por ID
    getClientById(id) {
        return this.clients.find((client) => client.id === id);
    }
}
