import { Body, Controller, Delete, Get, Param, ParseIntPipe, Post, Put, UseGuards } from '@nestjs/common';
import { CentersService } from './centers.service';
import { CreateCenterDto } from './dto/create.dto';
import { AuthGuard } from '../../common/guards/auth-guard';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { RoleGuard } from '../../common/guards/role-guard';
import { RolesGuard } from '../../common/decorators/roles';
import { Roles } from '../../generated/prisma/enums';
import { UpdateCenterdto } from './dto/update.dto';

@Controller('centers')
@ApiBearerAuth()
export class CentersController {
    constructor(private readonly centerService: CentersService) { }

    @ApiOperation({
        summary: `${Roles.superadmin}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Get()
    async getAllCenters() {
        return this.centerService.getAllCenters()
    }

    @ApiOperation({
        summary: `${Roles.superadmin}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Post()
    async createCenter(@Body() payload: CreateCenterDto) {
        return this.centerService.createCenter(payload)
    }

    @ApiOperation({
        summary: `${Roles.superadmin}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Put(":centerId")
    async updateCenter(
        @Param("centerId", ParseIntPipe) id: number,
        @Body() payload: UpdateCenterdto
    ) {
        return this.centerService.updateCenter(id,payload)
    }

    @ApiOperation({
        summary: `${Roles.superadmin}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Delete(":id")
    async deleteCenter(@Param("id", ParseIntPipe) id: number) {
        return this.centerService.deleteCenter(id)
    }
}
