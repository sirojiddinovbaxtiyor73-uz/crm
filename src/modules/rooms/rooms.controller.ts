import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { RoomsService } from './rooms.service';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from '../../generated/prisma/enums';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RoleGuard } from '../../common/guards/role-guard';
import { RolesGuard } from '../../common/decorators/roles';
import { CreateRoomDto } from './dto/create.dto';
import { UpdateRoomDto } from './dto/update.dto';
import type { Request } from "express";

type ReqType = Request & { user: { branch_id: number, center_id: number } }

@ApiBearerAuth()
@Controller('rooms')
export class RoomsController {
    constructor(private readonly roomsService: RoomsService) { }

    @ApiOperation({ summary: `${Roles.admin},${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get("archive")
    async getArchivedRooms(@Req() req: ReqType) {
        return this.roomsService.getArchivedRooms(req.user)
    }

    @ApiOperation({ summary: `${Roles.admin},${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get(":branchId")
    async getAllRooms(
        @Req() req: ReqType,
        @Param("branchId", ParseIntPipe) branchId: number
    ) {
        return this.roomsService.getAllRooms(branchId, req.user)
    }

    @ApiOperation({ summary: `${Roles.admin},${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Post(":branchId")
    async createRoom(
        @Req() req: ReqType,
        @Param("branchId", ParseIntPipe) branchId: number,
        @Body() payload: CreateRoomDto
    ) {
        return this.roomsService.createRoom(payload, branchId, req.user)
    }

    @ApiOperation({ summary: `${Roles.admin},${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Patch(":branchId")
    async updateRoom(
        @Req() req: ReqType,
        @Param("branchId", ParseIntPipe) id: number,
        @Body() payload: UpdateRoomDto
    ) {
        return this.roomsService.updateRoom(id, payload, req.user)
    }

    @ApiOperation({ summary: `${Roles.admin},${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Delete(":RoomId")
    async deleteRoom(
        @Req() req: ReqType,
        @Param("RoomId", ParseIntPipe) id: number
    ) {
        return this.roomsService.deleteRoom(id, req.user)
    }
}