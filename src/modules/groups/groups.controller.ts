import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { GroupsService } from './groups.service';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Roles } from '../../generated/prisma/enums';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RoleGuard } from '../../common/guards/role-guard';
import { RolesGuard } from '../../common/decorators/roles';
import { CreateGroupDto } from './dto/create.group.dto';
import type { Request } from 'express';

type ReqType = Request & { user: { id: number, branch_id: number, center_id: number } }

@ApiBearerAuth()
@Controller('groups')
export class GroupsController {
    constructor(private readonly groupService: GroupsService) { }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Get("all")
    async getAllGroups(@Req() req:ReqType){
        return this.groupService.getAllGroups(req.user)
    }

    @ApiOperation({ summary: `${Roles.admin}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin)
    @Post()
    async createGroup(
        @Body() payload: CreateGroupDto,
        @Req() req: ReqType
    ) {
        return this.groupService.createGroup(payload, req.user)
    }

}
