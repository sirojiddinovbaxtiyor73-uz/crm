import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import argon from "argon2"
import { JwtService } from '@nestjs/jwt';
import { LoginDto } from './dto/login.dto';
import { ForgetPasswordDto, SendOtpDto } from './dto/forget.password.dto';
import { EmailService } from '../../common/email/email.service';
import { RedisService } from '../../common/redis/redis.service';
@Injectable()
export class AuthService {
    constructor(
        private prisma: PrismaService,
        private jwtServise: JwtService,
        private emailService: EmailService,
        private redisService: RedisService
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

    async passwordChange(payload: ForgetPasswordDto) {

        let existUser = await this.prisma.staff.findFirst({
            where: {
                phone: payload.phone
            }
        })

        if (!existUser) {
            throw new NotFoundException()
        }

        let resOtp = await this.redisService.get(payload.phone)

        if (!resOtp) {
            throw new BadRequestException("Otp code expired")
        }

        if (resOtp != payload.code) {
            throw new BadRequestException("Otp code wrong!")
        }

        let hashPass = await argon.hash(payload.newPassword)

        await this.prisma.staff.update({
            data: { password: hashPass },
            where: { id: existUser.id }
        })

        await this.redisService.del(payload.phone)

        return {
            success: true,
            message: "Password successfully updated!"
        }

    }

    async sendOtp(payload: SendOtpDto) {
        let existUser = await this.prisma.staff.findFirst({
            where: {
                phone: payload.phone
            }
        })

        if (!existUser) {
            throw new NotFoundException()
        }


        let existOtp = await this.redisService.get(payload.phone)

        if (existOtp) {
            throw new ConflictException("Allaqachon kod yuborilgan")
        }

        let generateOtp = Math.floor(Math.random() * 100000)

        await this.emailService.sendEmail(existUser.email, generateOtp)

        await this.redisService.set(payload.phone, generateOtp)

        return {
            success: true,
            message: `Send otp code to '${existUser.email}' `
        }
    }

}
