import type { Client } from '../classes/client';
import {
    RequestBaseParams,
    ResponseItem,
    ResponseList,
    User,
    UserGroup,
} from '../types';

const GROUPS = '/groups';
const GROUPS_CONTAIN = `${GROUPS}/contain`;
const USERS_ME = '/users/me';

export class GroupApiService {
    constructor(private client: Client) {}

    list(params: RequestUserGroupListParams): Promise<ResponseList<UserGroup>> {
        return this.client.rest.get(GROUPS, params);
    }

    contain(user_id: number): Promise<UserGroup[]> {
        return this.client.rest.get(`${GROUPS_CONTAIN}/${user_id}`);
    }

    get(id: number): Promise<ResponseItem<UserGroup>> {
        return this.client.rest.get(`${GROUPS}/${id}`);
    }

    listUsers(
        id: number,
        params?: RequestBaseParams,
    ): Promise<ResponseList<User>> {
        return this.client.rest.get(`${GROUPS}/${id}/users`, params);
    }

    default(): Promise<ResponseItem<UserGroup>> {
        return this.client.rest.get(`${GROUPS}/default`);
    }

    create(data: CreateUserGroupParams): Promise<ResponseItem<UserGroup>> {
        return this.client.rest.post(GROUPS, data);
    }

    update(
        id: number,
        data: CreateUserGroupParams,
    ): Promise<ResponseItem<UserGroup>> {
        return this.client.rest.put(`${GROUPS}/${id}`, data);
    }

    delete(id: number): Promise<void> {
        return this.client.rest.delete(`${GROUPS}/${id}`);
    }

    leave(id: number): Promise<void> {
        return this.client.rest.delete(`${GROUPS}/${id}${USERS_ME}`);
    }
}

export interface RequestUserGroupListParams extends RequestBaseParams {
    id?: number[];
    name?: string;
    description?: string;
    search_field?: string;
}

export type CreateUserGroupParams = Pick<
    UserGroup,
    'name' | 'description' | 'icon' | 'icon_color' | 'is_default'
> & {
    users?: number[];
    forced_set_default_group: boolean;
};
