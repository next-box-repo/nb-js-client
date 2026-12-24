import type { Client } from '../classes/client';
import {
    HttpEvent,
    OnUploadProgress,
    PermissionType,
    RequestBaseParams,
    ResponseList,
    ResponseType,
    SpaceElement,
    StorageElementHistory,
    StorageElementType,
    StorageElementVersionLock,
    UserInfo,
} from '../types';
import { RequestStorageListParams } from './storage-element-api.service';

const SPACES = '/spaces';
const FILES = '/files';
const FILES_COPY = `${FILES}/copy`;
const FILES_UPLOAD = `${FILES}/upload`;
const FILES_LOCK = `${FILES}/lock`;
const FILES_UNLOCK = `${FILES}/unlock`;
const FILES_DOWNLOAD = `${FILES}/download`;
const FILES_DOWNLOAD_ZIP = `${FILES_DOWNLOAD}/zip`;
const FILES_RECOVER = `${FILES}/recover`;
const FILES_RECOVER_ALL = `${FILES_RECOVER}/all`;
const FILES_TRASH = `${FILES}/trash`;
const FILES_TRASH_ALL = `${FILES_TRASH}/all`;

export class SpaceFilesApiService {
    constructor(private client: Client) {}

    list(
        id: number,
        params: RequestSpaceElementListParams,
        signal?: AbortSignal,
    ): Promise<SpaceListResponse<SpaceElement>> {
        return this.client.rest.get(`${SPACES}/${id}${FILES}/list`, params, {
            signal,
        });
    }

    listAccessUsers(
        id: number,
        params: RequestSpaceFileAccessUsersParams,
    ): Promise<ResponseList<SpaceFileAccessUser>> {
        return this.client.rest.get(`${SPACES}/${id}/access/users`, params);
    }

    search(
        params?: RequestSpaceSearchParams,
    ): Promise<ResponseList<SpaceElement>> {
        return this.client.rest.get(`${SPACES}${FILES}/search`, params);
    }

    get(id: number, params: { file_id: string }): Promise<SpaceElement> {
        return this.client.rest.get(`${SPACES}/${id}${FILES}`, params);
    }

    history(
        id: number,
        params: RequestSpaceFileHistoryParams,
    ): Promise<ResponseList<StorageElementHistory>> {
        return this.client.rest.get(`${SPACES}/${id}${FILES}/history`, params);
    }

    create(
        id: number,
        params: RequestSpaceCreateElementParams,
    ): Promise<SpaceElement> {
        return this.client.rest.post(`${SPACES}/${id}${FILES}`, params);
    }

    replace(
        id: number,
        params: { file_id: string },
        data: any,
    ): Promise<SpaceElement> {
        const queryParams: Record<string, string> = Object.fromEntries(
            Object.entries(params)
                .filter(([, value]) => value !== undefined && value !== null)
                .map(([key, value]) => [key, String(value)]),
        );

        return this.client.rest.put(`${SPACES}/${id}${FILES}`, data, {
            params: queryParams,
        });
    }

    delete(id: number, params: RequestSpaceDeleteFilesParams): Promise<void> {
        return this.client.rest.delete(`${SPACES}/${id}${FILES}`, params);
    }

    copy(id: number, params: RequestSpaceCopyFileParams): Promise<void> {
        return this.client.rest.post(`${SPACES}/${id}${FILES_COPY}`, params);
    }

    copySync(id: number, params: RequestSpaceCopyFileParams): Promise<void> {
        return this.client.rest.post(
            `${SPACES}/${id}${FILES_COPY}_sync`,
            params,
        );
    }

    copyFromNextbox(
        id: number,
        params: RequestCopyFromNextboxParams,
    ): Promise<void> {
        return this.client.rest.post(
            `${SPACES}/${id}${FILES_COPY}/from/nextbox`,
            params,
        );
    }

    copyFromNextboxSync(
        id: number,
        params: RequestCopyFromNextboxParams,
    ): Promise<void> {
        return this.client.rest.post(
            `${SPACES}/${id}${FILES_COPY}/from/nextbox_sync`,
            params,
        );
    }

    copyToNextbox(
        id: number,
        params: RequestCopyToNextboxParams,
    ): Promise<void> {
        return this.client.rest.post(
            `${SPACES}/${id}${FILES_COPY}/to/nextbox`,
            params,
        );
    }

    copyToNextboxSync(
        id: number,
        params: RequestCopyToNextboxParams,
    ): Promise<void> {
        return this.client.rest.post(
            `${SPACES}/${id}${FILES_COPY}/to/nextbox_sync`,
            params,
        );
    }

    unzipFromNextbox(
        id: number,
        params: RequestUnzipFromNextboxParams,
    ): Promise<void> {
        return this.client.rest.post(
            `${SPACES}/${id}${FILES}/unzip/from/nextbox`,
            params,
        );
    }

    unzipToNextbox(
        id: number,
        params: RequestUnzipToNextboxParams,
    ): Promise<void> {
        return this.client.rest.post(
            `${SPACES}/${id}${FILES}/unzip/to/nextbox`,
            params,
        );
    }

    zipFromNextbox(
        id: number,
        params: RequestZipFromNextboxParams,
    ): Promise<void> {
        return this.client.rest.post(
            `${SPACES}/${id}${FILES}/zip/from/nextbox`,
            params,
        );
    }

    zipToNextbox(id: number, params: RequestZipToNextboxParams): Promise<void> {
        return this.client.rest.post(
            `${SPACES}/${id}${FILES}/zip/to/nextbox`,
            params,
        );
    }

    download(
        id: number,
        params: RequestSpaceDownloadFileParams,
    ): Promise<Blob> {
        return this.client.rest.get(
            `${SPACES}/${id}${FILES}/download`,
            params,
            {
                responseType: ResponseType.Blob,
            },
        );
    }

    createZipToDownload(
        id: number,
        params: RequestSpaceDownloadDirParams,
    ): Promise<Blob> {
        return this.client.rest.get(
            `${SPACES}/${id}${FILES_DOWNLOAD_ZIP}`,
            params,
            {
                responseType: ResponseType.Blob,
            },
        );
    }

    move(id: number, params: RequestSpaceMoveFilesParams): Promise<void> {
        return this.client.rest.post(`${SPACES}/${id}${FILES}/move`, params);
    }

    rename(
        id: number,
        params: RequestSpaceRenameFileParams,
    ): Promise<SpaceElement> {
        return this.client.rest.post(`${SPACES}/${id}${FILES}/rename`, params);
    }

    upload(
        onProgress: OnUploadProgress,
        id: number,
        file: File,
        params: RequestSpaceUploadParams,
    ): {
        promise: Promise<HttpEvent<SpaceElement>>;
        abort: () => void;
    } {
        const form = new FormData();

        form.set('overwrite', String(params.overwrite ?? false));
        if (params.parent_id) form.set('parent_id', params.parent_id);

        form.set('file', file);

        const { promise, abort } = this.client.rest.upload(
            `${SPACES}/${id}${FILES_UPLOAD}`,
            form,
            {
                onUploadProgress: (event) => {
                    onProgress(event);
                },
            },
        );

        return { promise, abort };
    }

    uploadNet(
        id: number,
        params: RequestSpaceUploadFromUrlParams,
    ): Promise<SpaceElement> {
        return this.client.rest.post(
            `${SPACES}/${id}${FILES_UPLOAD}/net`,
            params,
        );
    }

    recover(id: number, del_group_ids: number[]): Promise<void> {
        return this.client.rest.post(`${SPACES}/${id}/${FILES_RECOVER}`, {
            del_group_ids,
        });
    }

    recoverAll(id: number): Promise<void> {
        return this.client.rest.post(`${SPACES}/${id}/${FILES_RECOVER_ALL}`);
    }

    trash(id: number, del_group_id: number): Promise<void> {
        return this.client.rest.delete(`${SPACES}/${id}/${FILES_TRASH}`, {
            del_group_id,
        });
    }

    trashAll(id: number): Promise<void> {
        return this.client.rest.delete(`${SPACES}/${id}/${FILES_TRASH_ALL}`);
    }

    lock(
        id: number,
        file_id: string,
        file_version_id?: string,
    ): Promise<StorageElementVersionLock> {
        return this.client.rest.post(`${SPACES}/${id}/${FILES_LOCK}`, {
            file_id,
            ...(file_version_id ? { file_version_id } : {}),
        });
    }

    unlock(
        id: number,
        file_id: string,
        file_version_id?: string,
    ): Promise<void> {
        return this.client.rest.post(`${SPACES}/${id}/${FILES_UNLOCK}`, {
            file_id,
            ...(file_version_id ? { file_version_id } : {}),
        });
    }

    branch(id: number, file_id: string): Promise<ResponseList<SpaceElement>> {
        return this.client.rest.get(`${SPACES}/${id}/branch`, { file_id });
    }
}

export type RequestSpaceElementListParams = Pick<
    RequestStorageListParams,
    | 'is_search_dir'
    | 'limit'
    | 'max_size'
    | 'min_size'
    | 'offset'
    | 'order_by'
    | 'order_direction'
    | 'search'
    | 'type'
    | 'content_types'
    | 'zip_prefix'
> & {
    parent_id?: string;
};

export interface RequestSpaceGetFileParams {
    file_id: string;
}

export type RequestSpaceFileHistoryParams = Partial<
    Pick<RequestBaseParams, 'limit' | 'offset'>
> & {
    file_id: string;
};

export interface RequestSpaceReplaceFileParams {
    file_id: string;
}

export interface RequestSpaceCreateElementParams {
    name: string;
    type: StorageElementType;
    parent_id?: string;
    overwrite?: boolean;
    created_by_extension?: string;
}

export interface RequestSpaceDeleteFilesParams {
    file_ids: string[];
    hard?: boolean;
}

export interface RequestSpaceCopyFileParams {
    file_id: string;
    file_version_id?: string | null;
    zip_entry_path?: string;
    name?: string | null;
    to_parent_id?: string | null;
    to_space_id?: number | null;
    work_dir_path_from?: string | null;
    work_dir_path_to?: string | null;
    overwrite?: boolean;
    resolve_conflict_duplicate?: boolean;
}

export type RequestCopyFromNextboxParams = Pick<
    RequestSpaceCopyFileParams,
    | 'file_version_id'
    | 'zip_entry_path'
    | 'name'
    | 'to_parent_id'
    | 'overwrite'
    | 'resolve_conflict_duplicate'
> & {
    from_path: string;
    from_divide_id?: number | null;
};

export type RequestCopyToNextboxParams = Pick<
    RequestSpaceCopyFileParams,
    | 'file_id'
    | 'file_version_id'
    | 'zip_entry_path'
    | 'name'
    | 'overwrite'
    | 'resolve_conflict_duplicate'
> & {
    to_path: string;
    to_divide_id?: number | null;
};

export interface RequestUnzipFromNextboxParams {
    dst_folder: string;
    from_path: string;
    from_divide_id?: number | null;
    to_parent_id?: string | null;
    overwrite?: boolean;
}

export interface RequestUnzipToNextboxParams {
    dst_folder: string;
    file_id: string;
    to_path: string;
    to_divide_id?: number | null;
    overwrite?: boolean;
}

export interface RequestZipFromNextboxParams {
    from_paths: string[];
    from_divide_id?: number | null;
    to_parent_id?: string | null;
    name?: string;
    overwrite?: boolean;
    time_zone?: number;
}

export interface RequestZipToNextboxParams {
    file_ids: string[];
    to_path: string;
    to_divide_id?: number | null;
    name?: string;
    overwrite?: boolean;
    time_zone?: number;
}

export interface RequestSpaceDownloadFileParams {
    file_id: string;
    file_version_id?: string;
    download?: boolean;
    last_used_extension?: string;
    with_preview?: boolean;
    zip_entry_path?: string;
}

export interface RequestSpaceDownloadDirParams {
    file_id: string;
    zip_entry_path?: string;
}

export interface RequestSpaceMoveItem {
    file_id: string;
    to_parent_id?: string;
}

export interface RequestSpaceMoveFilesParams {
    move_items: RequestSpaceMoveItem[];
}

export interface RequestSpaceRenameFileParams {
    file_id: string;
    name: string;
}

export interface RequestSpaceUploadParams {
    parent_id?: string;
    overwrite: boolean;
}

export interface RequestSpaceUploadFromUrlParams {
    name: string;
    url: string;
    parent_id?: string;
    overwrite?: boolean;
}

export type RequestSpaceSearchParams = Pick<
    RequestStorageListParams,
    | 'search'
    | 'content_types'
    | 'min_size'
    | 'max_size'
    | 'limit'
    | 'offset'
    | 'order_by'
    | 'order_direction'
    | 'tag_ids'
>;

export interface SpaceListResponse<T> extends ResponseList<T> {
    files_count: number;
    folders_count: number;
    access_mode: PermissionType;
}

export type RequestSpaceFileAccessUsersParams = Partial<
    Pick<RequestBaseParams, 'limit' | 'offset'>
> & {
    file_id: string;
    with_owner?: boolean;
    search?: string;
    access_mode?: PermissionType;
};

export interface SpaceFileAccessUser {
    access_mode: PermissionType;
    user_info: Omit<UserInfo, 'is_active'>;
}
