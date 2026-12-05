import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { CreatorsService } from './creators.service';
import { CreateCreatorDto } from './dto/create.dto';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RoleGuard } from '../../common/guards/role-guard';
import { Roles } from '../../generated/prisma/enums';
import { RolesGuard } from '../../common/decorators/roles';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

@ApiBearerAuth()
@Controller('creators')
export class CreatorsController {
    constructor(private readonly creatorsService: CreatorsService) { }
    
    @ApiOperation({
        summary: `${Roles.superadmin}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Get()
    async getAllCreators() {
        return this.creatorsService.getAllCreators()
    }

    
    @ApiOperation({
        summary: `${Roles.superadmin}`
    })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.superadmin)
    @Post(":centerId")
    async createCreator(
        @Body() payload: CreateCreatorDto,
        @Param("centerId", ParseIntPipe) centerId: number
    ) {
        return this.creatorsService.createCreator(payload, centerId);
    }
}
