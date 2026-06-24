interface ApiError {
    message : string;
    status: number;
}


export class ProductsApiError implements ApiError{
    message: string;
    status: number;
    error:any;
    constructor(message:string,status:number){
        this.message = `[ProductsApiError]: ${message}`;
        this.status = status
    }
}

export class ValidationError implements ApiError {
    message: string;
    status: number;
    constructor(message: string) {
        this.status = 400;
        this.message = `[ValidationError]: ${message}`;
    }
}

export class ServerError implements ApiError {
    message: string;
    status: number;
    constructor(message: string,status:number) {
        this.status = status;
        this.message = `[ServerError]: ${message}`;
    }
}

