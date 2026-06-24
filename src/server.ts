import { createServer } from "http";
import app from "./app";
import { dbClient } from "./db/client";
import { logger } from "./utils/logger";
import { CONFIG } from "./config/config";

const server = createServer(app)
async function start(){
    try {
        await dbClient.connectDB()
         logger.info(`DATABASE_CONNECTED`)
   } catch (e:any) {
      logger.err(`DATABASE_CONNECTION_FAILED ${JSON.stringify(e,null,2)}`)
      process.exit(1)
   }

   server.listen(CONFIG.PORT,()=>{
     logger.info(`SERVER_RUNNING_ON: http://localhost:${CONFIG.PORT}`)
   })
   server.on('error',(e)=>{
    logger.err(`ERROR_OCCURED_IN_SERVER_STARTUP :${JSON.stringify(e,null,2)}`)
    process.exit(1)
   })
}
start()