import { Injectable, Logger, OnModuleInit } from "@nestjs/common";
import { PrismaService } from "../database/prisma.service";
import argon from "argon2"
@Injectable()
export class UserSeeder implements OnModuleInit {
    constructor(private prisma: PrismaService) { }
    async onModuleInit() {

        const existSuperAdmin = await this.prisma.staff.findFirst({
            where: {
                phone: "+998888902010"
            }
        })

        if (existSuperAdmin) {
            Logger.log("✅ superadmin already exist")
        } else {
            await this.prisma.staff.create({
                data: {
                    fullname: "Sirojiddinov Baxtiyor",
                    phone: "+998888902010",
                    email: "baxtiyorsirojiddinov73@gmail.com",
                    password: await argon.hash("16032010"),
                    role: "superadmin",
                    birthdate: new Date("2010-03-16"),
                    branch_id: null
                }
            })
            Logger.log("✅ superadmin created")
        }



    }
}