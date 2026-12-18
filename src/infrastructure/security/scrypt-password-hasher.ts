import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "crypto"
import { promisify } from "util"
import { IPasswordHasher } from "../../domain/interfaces/password-hasher.interface"

const scrypt = promisify(scryptCallback)

export class ScryptPasswordHasher implements IPasswordHasher {
    async hash(password: string) {
        const salt = randomBytes(16)
        const derivedKey = (await scrypt(password, salt, 64)) as Buffer
        return `${salt.toString("hex")}:${derivedKey.toString("hex")}`
    }

    async verify(password: string, passwordHash: string) {
        const [saltHex, keyHex] = passwordHash.split(":")
        if (!saltHex || !keyHex) {
            return false
        }

        const salt = Buffer.from(saltHex, "hex")
        const expected = Buffer.from(keyHex, "hex")
        if (salt.length !== 16 || expected.length !== 64) {
            return false
        }

        const actual = (await scrypt(password, salt, expected.length)) as Buffer
        return timingSafeEqual(actual, expected)
    }
}
