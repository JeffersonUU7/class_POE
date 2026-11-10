export interface Client {
    id: number;
    name: string;
    email: string;
}

export class ClientModel {
    private clients: Client[] = [];
    private currentId: number = 1;

    // Regla de negocio: Agregar Clientes
    public addClient(name: string, email: string): Client {
        const newClient: Client = {
            id: this.currentId++,
            name,
            email
        };
        this.clients.push(newClient);
        return newClient;
    }

    // Regla de negocio: Obtener todos los clientes
    public getAllClients(): Client[] {
        return this.clients;
    }

    // Regla de negocio: Buscar cliente por ID
    public getClientById(id: number): Client | undefined {
        return this.clients.find((client) => client.id === id);
    }
}
