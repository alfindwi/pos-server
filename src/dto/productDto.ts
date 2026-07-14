
export interface Product {
    name : string;
    description?: string | null;
    price : number;
    stock : number;
}

export interface PaginationParams {
    page: number;
    limit: number;
}