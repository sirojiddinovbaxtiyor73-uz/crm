import { Global, Module } from "@nestjs/common";
import { MailerModule } from "@nestjs-modules/mailer";
import { ConfigService } from "@nestjs/config";
import { join } from "path";
import { HandlebarsAdapter } from "@nestjs-modules/mailer/adapters/handlebars.adapter.js";
import { EmailService } from "./email.service";

@Global()
@Module({
    imports: [
        MailerModule.forRootAsync({
            inject: [ConfigService],
            useFactory: (config: ConfigService) => ({
                transport: {
                    host: "smtp.gmail.com",
                    port: 587,
                    secure: false,
                    auth: {
                        user: config.get("MAIL_USER"),
                        pass: config.get("MAIL_PASS"),
                    },
                },
                defaults: {
                    from: `"n30" <${config.get("MAIL_USER")}>`,
                },
                template: {
                    dir: join(process.cwd(), "src", "templates"),
                    adapter: new HandlebarsAdapter(),
                    options: { strict: true },
                },
            }),
        }),
    ],
    providers: [EmailService],
    exports: [EmailService],
})
export class EmailModule {}