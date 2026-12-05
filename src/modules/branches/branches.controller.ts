import { Body, Controller, Get, Post, Req, UseGuards } from '@nestjs/common';
import { BranchesService } from './branches.service';
import { CreateBranchDto } from './dto/create.dto';
import type { Request } from "express";
import { AuthGuard } from '../../common/guards/auth-guard';
import { RoleGuard } from '../../common/guards/role-guard';
import { RolesGuard } from '../../common/decorators/roles';
import { Roles } from '../../generated/prisma/enums';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('branches')
export class BranchesController {
    constructor(private readonly branchesServise: BranchesService) { }

    @ApiOperation({
        summary: `${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Get()
    async getAllBranches(@Req() req: Request & { user: { center_id: number } }) {
        return this.branchesServise.getAllBranches(req["user"])
    }

    @ApiOperation({
        summary: `${Roles.creator}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.creator)
    @Post()
    async createBranch(
        @Req() req: Request & { user: { center_id: number } },
        @Body() payload: CreateBranchDto
    ) {
        return this.branchesServise.createBranch(payload, req["user"])
    }
}
