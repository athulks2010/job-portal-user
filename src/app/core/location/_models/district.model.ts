export interface District {
    _id: string;
    stateId: string;
    name: string;
    code?: string;
    status: {
        isSuspend: boolean;
        isDelete: boolean;
    };
    isDelete: boolean
}