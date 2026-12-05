import { ConflictException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/database/prisma.service';
import { CreateRoomDto } from './dto/create.dto';
import { UpdateRoomDto } from './dto/update.dto';

type UserType = { branch_id: number, center_id: number }

@Injectable()
export class RoomsService {
    constructor(private prisma: PrismaService) { }

    private async checkBranchAccess(branchId: number, user: UserType) {
        const branch = await this.prisma.branches.findFirst({
            where: { id: branchId }
        })

        if (!branch) {
            throw new NotFoundException("Branch not found with this ID")
        }

        const allowed = user.branch_id ? user.branch_id === branchId : branch.center_id === user.center_id

        if (!allowed) {
            throw new ForbiddenException("You aren't authorized to access this branch")
        }
    }

    private async getRoomWithAccess(id: number, user: UserType) {
        const room = await this.prisma.rooms.findFirst({
            where: { id },
            include: { branch: true }
        })

        if (!room) {
            throw new NotFoundException("Room not found with this ID")
        }

        const allowed = user.branch_id ? user.branch_id === room.branch_id : room.branch.center_id === user.center_id

        if (!allowed) {
            throw new ForbiddenException("You aren't authorized to access this room")
        }

        return room
    }

    async getAllRooms(branchId: number, user: UserType) {
        await this.checkBranchAccess(branchId, user)

        const rooms = await this.prisma.rooms.findMany({
            where: {
                branch_id: branchId,
                status: "active"
            },
            select: {
                id: true,
                name: true,
                capacity: true,
                created_at: true
            }
        })

        return { success: true, data: rooms }
    }

    async getArchivedRooms(user: UserType) {
        const rooms = await this.prisma.rooms.findMany({
            where: {
                status: "inactive",
                branch: user.branch_id
                    ? { id: user.branch_id }
                    : { center_id: user.center_id }
            },
            select: {
                id: true,
                name: true,
                capacity: true,
                status:true,
                branch_id: true,
                updated_at: true
            }
        })

        return { success: true, data: rooms }
    }

    async createRoom(payload: CreateRoomDto, branchId: number, user: UserType) {
        await this.checkBranchAccess(branchId, user)

        const existRoom = await this.prisma.rooms.findFirst({
            where: {
                branch_id: branchId,
                name: payload.name
            }
        })

        if (existRoom) {
            throw new ConflictException("Room already exist with this name")
        }

        await this.prisma.rooms.create({
            data: {
                ...payload,
                branch_id: branchId
            }
        })

        return { success: true, message: "Room created" }
    }

    async updateRoom(id: number, payload: UpdateRoomDto, user: UserType) {
        const room = await this.getRoomWithAccess(id, user)

        if (payload.name) {
            const existRoom = await this.prisma.rooms.findFirst({
                where: {
                    branch_id: room.branch_id,
                    name: payload.name,
                    id: { not: id }
                }
            })

            if (existRoom) {
                throw new ConflictException("Room already exist with this name")
            }
        }

        await this.prisma.rooms.update({
            where: { id },
            data: payload
        })

        return { success: true, message: "Room updated" }
    }

    async deleteRoom(id: number, user: UserType) {
        await this.getRoomWithAccess(id, user)

        await this.prisma.rooms.update({
            where: { id },
            data: { status: "inactive" }
        })

        return { success: true, message: "Room archived" }
    }
}