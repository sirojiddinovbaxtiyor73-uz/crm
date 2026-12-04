import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import argon from "argon2"
import { CreateCenterDto } from './dto/create.dto';
import { UpdateCenterdto } from './dto/update.dto';

@Injectable()
export class CentersService {
    constructor(private prisma: PrismaService) { }

    async getAllCenters() {
        const centers = await this.prisma.centers.findMany({
            where: {
                status: 'active'
            },
            select: {
                id: true,
                name: true,
                phone: true,
                created_at: true
            }
        })

        return {
            success: true,
            data: centers
        }
    }

    async createCenter(payload: CreateCenterDto) {
        const hashPassword = await argon.hash(payload.password)
        await this.prisma.centers.create({
            data: {
                ...payload,
                password: hashPassword
            }
        })
        return {
            success: true,
            message: "Center created!"
        }
    }

    async updateCenter(id: number, payload: UpdateCenterdto) {
        const existCenter = await this.prisma.centers.findUnique({
            where: { id }
        })
        if (!existCenter) {
            throw new NotFoundException("Center not found")
        }

        await this.prisma.centers.update({
            data: payload,
            where: { id }
        })

        return {
            success: true,
            message: "Center updated"
        }

    }

    async deleteCenter(id: number) {
        const existcenter = await this.prisma.centers.findUnique({
            where: { id }
        })

        if (!existcenter) {
            throw new NotFoundException("Center not found")
        }

        await this.prisma.centers.update({
            data: {
                status: "inactive"
            },
            where: {
                id: id
            }
        })

        return {
            success: true,
            message: "Center deleted"
        }
    }
}
