export interface TokenClaims {
    userId: string
    email: string
    role: string
}

export interface ITokenService {
    sign(claims: TokenClaims): string
    verify(token: string): TokenClaims
}
