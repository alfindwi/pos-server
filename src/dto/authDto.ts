
export interface LoginDto {
    identifier: string; // bisa email atau username
    password: string;
}

export interface RegisterDto {
    username: string;
    password: string;
    email: string;
    fullName: string;
}

export interface RefreshTokenDto {
    refreshToken: string;
}

export interface ResetPasswordDto {
    email: string;
    password: string;
}

export interface VerifyOTPDto {
    email: string;
    otp: string;
}

