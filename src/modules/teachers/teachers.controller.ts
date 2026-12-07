import { BadRequestException, Body, Controller, Get, Post, Req, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { TeachersService } from './teachers.service';
import { CreateTeacherDto } from './dto/create.teacher.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import type { Request } from 'express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation } from '@nestjs/swagger';
import { AuthGuard } from '../../common/guards/auth-guard';
import { RoleGuard } from '../../common/guards/role-guard';
import { RolesGuard } from '../../common/decorators/roles';
import { Gender, Roles } from '../../generated/prisma/enums';

type ReqType = Request & { user: { id: number, branch_id: number, center_id: number } }

@ApiBearerAuth()
@Controller('teachers')
export class TeachersController {
    constructor(private readonly teachersService: TeachersService) { }

    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @ApiOperation({
        summary: ` ${Roles.creator},${Roles.admin}`
    })
    @Get()
    async getAllTeachers(@Req() req: ReqType){
        return this.teachersService.getAllTeachers(req.user)
    }




    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @ApiOperation({
        summary: ` ${Roles.creator}`
    })
    @ApiBody({
        schema: {
            type: "object",
            properties: {
                fullname: { type: "string" },
                phone: { type: "string" },
                email: { type: "string" },
                birthdate: { type: "string", format: "date", example: "2000-10-10" },
                gender: { type: "string", enum: Object.values(Gender) },
                groupIds: { type: "array" },
                password: { type: "string" },
                branch_id: { type: "number", example: 1 },
                photo: { type: "string", format: "binary" }
            }
        }
    })
    @ApiConsumes("multipart/form-data")
    @UseGuards(AuthGuard, RoleGuard)
    @RolesGuard(Roles.admin, Roles.creator)
    @Post()
    @UseInterceptors(
        FileInterceptor("photo", {
            storage: diskStorage({
                destination: "./uploads/teachers",
                filename: (req, file, cb) => {
                    cb(null, `${Date.now()}${extname(file.originalname)}`)
                },
            }),
            limits: { fileSize: 2 * 1024 * 1024 },
            fileFilter: (req, file, cb) => {
                if (!/^image\/(jpeg|png|svg|jpeg|webp)$/.test(file.mimetype)) {
                    return cb(new BadRequestException("Faqat jpeg, png yoki webp rasm yuklash mumkin"), false)
                }
                cb(null, true)
            },
        })
    )
    async createTeacher(
        @Body() payload: CreateTeacherDto,
        @Req() req: ReqType,
        @UploadedFile() file?: Express.Multer.File
    ) {
        return this.teachersService.createTeacher(payload, req.user, file?.filename)
    }
}