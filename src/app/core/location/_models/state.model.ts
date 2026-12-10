export interface State {
    _id: string;
    countryId: string;
    name: string;
    code?: string;
    status: {
        isSuspend: boolean;
        isDelete: boolean;
    };
    isDelete: boolean;
}