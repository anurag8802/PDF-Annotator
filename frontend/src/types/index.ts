export interface User {
    id: string;
    email: string;
}

export interface AuthResponse {
    token: string;
    user: User;
    message: string;
}

export interface PDF {
    uuid: string;
    filename: string;
    uploadedAt: string;
    url?: string;
    matchType?: 'content' | 'annotation' | null;
}

export interface Highlight {
    uuid: string;
    pdfUuid: string;
    pageNumber: number;
    text: string;
    position: {
        x: number;
        y: number;
        width: number;
        height: number;
    };
    color: string;
    notes?: string;
    tags?: string[];
    createdAt: string;
}
