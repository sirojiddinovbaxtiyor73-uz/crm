import { Global, Module } from "@nestjs/common";
import { MailerModule } from "@nestjs-modules/mailer";
import { join } from "path";
import {HandlebarsAdapter} from "@nestjs-modules/mailer/adapters/handlebars.adapter.js";
import { EmailService } from "./email.service";

@Global()
@Module({
    imports: [
        MailerModule.forRoot({
            transport:{
                service:"gmail",
                auth:{
                    user:"sirojiddinovbaxtiyor73@gmail.com",
                    pass:"izquloozensfqjls"
                }
            },
            defaults:{
                from:"n30<sirojiddinovbaxtiyor73@gmail.com>"
            },
            template:{
                dir:join(process.cwd(),"src","templates"),
                adapter:new HandlebarsAdapter(),
                options:{
                    strict:true
                }
            }
        })
    ],
    providers:[EmailService],
    exports:[EmailService]
})
export class EmailModule {}