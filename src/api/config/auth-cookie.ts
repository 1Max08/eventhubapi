import { CookieOptions } from "express-serve-static-core"

const sameSiteSetting = process.env.COOKIE_SAME_SITE
const sameSite: CookieOptions["sameSite"] = sameSiteSetting === "strict" || sameSiteSetting === "none"
    ? sameSiteSetting
    : "lax"
const secure = process.env.NODE_ENV === "production" || sameSite === "none"

export const ACCESS_TOKEN_COOKIE = "eventhub_access_token"

export const accessTokenCookieOptions: CookieOptions = {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
    maxAge: 60 * 60 * 1000,
}

export const clearAccessTokenCookieOptions: CookieOptions = {
    httpOnly: true,
    secure,
    sameSite,
    path: "/",
}
