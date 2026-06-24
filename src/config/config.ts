import { config } from "dotenv";
config()

export const CONFIG = {
    PORT:Number(process.env.PORT)
} as const;

export const SECRETS = {
    DATABASE_URL:String(process.env.DATABASE_URL)
} as const

