import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import argon from "argon2"
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtServise: JwtService
    ) { }
    async login(payload: LoginDto) {
        const { phone, password } = payload

        let existStaff = await this.prisma.staff.findFirst({
            where: {
                phone: phone
            }
        })

        if (!existStaff) {
            throw new NotFoundException("Staff not found with this phone or password")
        }

        if (!await argon.verify(existStaff.password, password)) {
            throw new NotFoundException("Password incorrect")
        }

        return {
            success: true,
            message: "You are login",
            role: existStaff.role,
            accessToken: this.jwtServise.sign(existStaff, { secret: process.env.JWT_SECRET })
        }
    }

    async loginCreator(payload: LoginDto) {
        const { phone, password } = payload

        let existCreator = await this.prisma.creators.findFirst({
            where: {
                phone: phone
            }
        })

        if (!existCreator) {
            throw new NotFoundException("Creator not found with this phone or password")
        }

        if (!await argon.verify(existCreator.password, password)) {
            throw new NotFoundException("Password incorrect")
        }

        return {
            success: true,
            message: "You are login",
            role: existCreator.role,
            accessToken: this.jwtServise.sign(existCreator, { secret: process.env.JWT_SECRET })
        }
    }

}
