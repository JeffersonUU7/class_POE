import { apiDownload, apiRequest } from '../services/Api';
import { IndexedDbCache } from '../services/IndexedDbCache';

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface UserPage {
  users: User[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface UserPageResult {
  data: UserPage;
  fromCache: boolean;
  cacheWarning?: string;
}

function makeCacheKey(accountId: number, search: string, page: number, pageSize: number): string {
  return `${accountId}:${pageSize}:${page}:${search.toLocaleLowerCase()}`;
}

export class UserModel {
  static async readPage(
    accountId: number,
    search: string,
    page: number,
    pageSize: number,
  ): Promise<UserPageResult> {
    const cacheKey = makeCacheKey(accountId, search, page, pageSize);
    const query = new URLSearchParams({
      search,
      page: String(page),
      pageSize: String(pageSize),
    });

    try {
      // El servidor es el original; IndexedDB solo sirve de copia si se pierde la conexión.
      const data = await apiRequest<UserPage>(`/api/users?${query}`);
      try {
        await IndexedDbCache.savePage(cacheKey, accountId, data);
        return { data, fromCache: false };
      } catch (error) {
        console.error('No se pudo guardar la copia en IndexedDB:', error);
        return {
          data,
          fromCache: false,
          cacheWarning: 'Los datos se cargaron, pero no se pudo guardar la copia local en IndexedDB.',
        };
      }
    } catch (error) {
      // Solo se muestra la copia local si el servidor no está disponible.
      if (error instanceof TypeError) {
        const cached = await IndexedDbCache.getPage(cacheKey);
        if (cached) return { data: cached, fromCache: true };
      }
      throw error;
    }
  }

  static async create(name: string, email: string): Promise<void> {
    await apiRequest('/api/users', {
      method: 'POST',
      body: JSON.stringify({ name, email }),
    });
  }

  static async update(id: number, name: string, email: string): Promise<void> {
    await apiRequest(`/api/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, email }),
    });
  }

  static async delete(id: number): Promise<void> {
    await apiRequest(`/api/users/${id}`, { method: 'DELETE' });
  }

  static async exportCsv(search: string): Promise<Blob> {
    const query = new URLSearchParams({ search });
    return apiDownload(`/api/users/export?${query}`);
  }
}
