import { Body, Controller, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { CreateCourseDto } from './dto/create.dto';
import type { Request } from 'express';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RoleGuard } from '../../common/guards/role-guard';
import { RolesGuard } from '../../common/decorators/roles';
import { Roles } from '../../generated/prisma/enums';
import { ApiBearerAuth, ApiOperation } from '@nestjs/swagger';

type ReqType = Request & { user: { branch_id: number, center_id: number } }

@ApiBearerAuth()
@Controller('courses')
export class CoursesController {
    constructor(private readonly courseServise: CoursesService) { }

    @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Get(":branchId")
    async getCourses(
        @Param("branchId",ParseIntPipe) branchId : number,
        @Req() req:ReqType
    ){
        return this.courseServise.getCourses(branchId,req.user)
    }


    @ApiOperation({ summary: `${Roles.admin}, ${Roles.creator}` })
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Post()
    async createCourse(
        @Body() payload: CreateCourseDto,
        @Req() req: ReqType
    ) {
        return this.courseServise.createCourse(payload, req.user)
    }
}
