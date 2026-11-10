import type { UserPage } from '../models/UserModel';

interface CachedPage {
  key: string;
  accountId: number;
  data: UserPage;
}

const databaseName = 'crud-usuarios-cache';
const storeName = 'userPages';

export class IndexedDbCache {
  private static databasePromise: Promise<IDBDatabase> | null = null;

  private static openDatabase(): Promise<IDBDatabase> {
    if (this.databasePromise) return this.databasePromise;

    this.databasePromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(databaseName, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        const store = database.createObjectStore(storeName, { keyPath: 'key' });
        store.createIndex('accountId', 'accountId', { unique: false });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error ?? new Error('No se pudo abrir IndexedDB.'));
      request.onblocked = () => reject(new Error('Cierra otras pestañas para actualizar la caché.'));
    });

    return this.databasePromise;
  }

  static async getPage(key: string): Promise<UserPage | null> {
    const database = await this.openDatabase();
    return new Promise((resolve, reject) => {
      const request = database.transaction(storeName, 'readonly').objectStore(storeName).get(key);
      request.onsuccess = () => resolve((request.result as CachedPage | undefined)?.data ?? null);
      request.onerror = () => reject(request.error ?? new Error('No se pudo leer la caché.'));
    });
  }

  static async savePage(key: string, accountId: number, data: UserPage): Promise<void> {
    const database = await this.openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readwrite');
      // Se guarda una copia por cuenta, búsqueda y página; el servidor sigue siendo el original.
      transaction.objectStore(storeName).put({ key, accountId, data } satisfies CachedPage);
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('No se pudo guardar la caché.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Se canceló el guardado de la caché.'));
    });
  }

  static async clearAccount(accountId: number): Promise<void> {
    const database = await this.openDatabase();
    return new Promise((resolve, reject) => {
      const transaction = database.transaction(storeName, 'readwrite');
      const store = transaction.objectStore(storeName);
      // Al salir de la cuenta se quitan también las copias guardadas en este navegador.
      const request = store.index('accountId').openCursor(IDBKeyRange.only(accountId));
      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor) {
          cursor.delete();
          cursor.continue();
        }
      };
      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error ?? new Error('No se pudo borrar la caché.'));
      transaction.onabort = () => reject(transaction.error ?? new Error('Se canceló el borrado de la caché.'));
    });
  }
}
