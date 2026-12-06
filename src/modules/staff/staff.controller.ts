import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { StaffService } from './staff.service';
import { CreateStaffDto } from './dto/create.dto';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RoleGuard } from '../../common/guards/role-guard';
import { RolesGuard } from '../../common/decorators/roles';
import { Roles } from '../../generated/prisma/enums';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import type { Request } from 'express';

type ReqType = Request & { user: { branch_id: number, center_id: number } }

@ApiBearerAuth()
@Controller('staff')
export class StaffController {
    constructor(private readonly staffService: StaffService) { }

    @ApiOperation({
        summary: `${Roles.admin, Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get(":branchId")
    async getStaff(
        @Param("branchId", ParseIntPipe) branchId: number,
        @Req() req: ReqType
    ) {
        return this.staffService.getStaff(branchId,req.user)
    }



    @ApiOperation({
        summary: `${Roles.admin, Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Post()
    async createStaff(
        @Body() payload: CreateStaffDto,
        @Req() req: ReqType
    ) {
        return this.staffService.createStaff(payload, req.user)
    }
}
