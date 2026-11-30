import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import argon from "argon2"
import { CreateCenterDto } from './dto/create.dto';

@Injectable()
export class CentersService {
    constructor(private prisma: PrismaService) { }

    async createCenter(payload: CreateCenterDto) {
        const hashPassword = await argon.hash(payload.password)
        await this.prisma.centers.create({
            data: {
                ...payload,
                password: hashPassword
            }
        })
        return {
            success:true,
            message:"Center created!"
        }
    }
}
