import type { Client } from "../classes/client";
import { Appeal, Category, ResponseItem, ResponseList } from "../types";


const APPEALS = '/users/appeals';
const CATEGORY = `${APPEALS}/category`;
const SUBCATEGORY = `${APPEALS}/subcategory`;
const FILE = `${APPEALS}/file`;

export class UsersAppealsApiService {
    constructor(private client: Client) {}

    category(params?: RequestAppealCategoryParams): Promise<ResponseList<Category>> {
        return this.client.rest.get(CATEGORY, params);
    }
    
    subcategory(
        params: RequestAppealSubcategoryParams,
    ): Promise<ResponseList<Category>> {
        return this.client.rest.get(SUBCATEGORY, params);
    }
    
    uploadFile(file: File): Promise<ResponseItem<string>> {
        const formData = new FormData();
        formData.append('file', file);

        return this.client.rest.post(FILE, formData);
    }
    
    deleteFile(id: string): Promise<void> {
        return this.client.rest.delete(`${FILE}/${id}`);
    }

    createAppeal(data: Appeal): Promise<void> {
        return this.client.rest.post(APPEALS, data);
    }    
}

export interface RequestAppealCategoryParams {
    lang?: string;
}

export interface RequestAppealSubcategoryParams extends RequestAppealCategoryParams {
    category_code: string;
}
